from __future__ import annotations

from pathlib import Path
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.database import Base, get_db, init_db
from app.main import app


def _make_client(tmp_path: Path) -> TestClient:
    db_file = tmp_path / 'integration.db'
    engine = create_engine(f'sqlite:///{db_file.as_posix()}', connect_args={'check_same_thread': False})
    TestingSession = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)
    init_db(engine)

    def _override_db():
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = _override_db
    return TestClient(app)


def test_full_projects_crud_patch_recalc_and_a4_pdf(tmp_path: Path) -> None:
    client = _make_client(tmp_path)
    try:
        headers_a = {'X-Session-Id': 'br_guest_team_a'}
        headers_b = {'X-Session-Id': 'br_guest_team_b'}

        # Health endpoint
        h = client.get('/api/v1/health')
        assert h.status_code == 200
        assert h.json()['status'] == 'ok'

        raw_request = (
            '[10:12] Dr. Mehta: Hey can we build an online appointment booking site for our 2 clinics? '
            'Patients should pick a dentist and time slot.\n'
            '[10:14] Dr. Mehta: Need WhatsApp reminders sent 24h before appointment.\n'
            '[10:15] Reception Lead: Wait we still want patients to pay a deposit only in cash at the desk, not online.\n'
            '[10:18] Dr. Mehta: Actually Stripe card payments during booking would save so many no-shows! Let\'s include that.\n'
            '[10:21] Dr. Mehta: Keep it super simple, maybe 4 or 5 pages? Send quote asap, hoping to go live right after the festival.'
        )

        # Create + analyze via 9-layer pipeline
        res = client.post(
            '/api/v1/analysis/analyze',
            headers=headers_a,
            json={
                'title': 'Solis Dental Booking Portal',
                'client_name': 'Solis Dental Clinic',
                'source_channel': 'chat',
                'raw_request': raw_request,
            },
        )
        assert res.status_code == 200
        data = res.json()
        project = data['project']
        summary = data['summary']
        pid = project['id']

        assert summary['contradiction_count'] >= 1
        assert summary['out_of_scope_count'] == 0
        assert project['brief']['explicit_exclusions_found'] is False
        assert project['brief']['overview']['budget'] == 'To be confirmed'
        assert project['brief']['overview']['deadline'] == 'To be confirmed'
        assert not project['brief']['overview']['objective'].startswith('Mehta:')

        # All deliverables must trace back to confirmed requirements only
        confirmed_titles = {r['title'] for r in project['brief']['requirements'] if r['category'] == 'confirmed'}
        for d in project['brief']['deliverables']:
            assert d['title'] in confirmed_titles

        # Workspace isolation via X-Session-Id
        assert client.get(f'/api/v1/projects/{pid}', headers=headers_b).status_code == 404
        assert len(client.get('/api/v1/projects', headers=headers_a).json()) == 1
        assert len(client.get('/api/v1/projects', headers=headers_b).json()) == 0

        # PATCH recalculates readiness & risks + bumps revision
        old_score = project['readiness_score']
        resolved_reqs = [
            {**r, 'category': 'confirmed', 'verified': True} if r['category'] == 'contradiction' else r
            for r in project['brief']['requirements']
        ]
        patch_res = client.patch(
            f'/api/v1/projects/{pid}/brief',
            headers=headers_a,
            json={
                'overview': {
                    'budget': '$9,500 fixed',
                    'deadline': '2027-02-15',
                    'content_owner': 'Dr. Mehta',
                },
                'requirements': resolved_reqs,
            },
        )
        assert patch_res.status_code == 200
        patched = patch_res.json()
        assert patched['revision'] == 2
        assert patched['readiness_score'] > old_score
        assert patched['summary']['contradiction_count'] == 0

        # Reanalyze bumps revision cleanly
        re_res = client.post(
            f'/api/v1/projects/{pid}/reanalyze',
            headers=headers_a,
            json={
                'raw_request': (
                    'We need an online booking portal with Stripe card payments and WhatsApp reminders.\n'
                    'Explicitly out of scope: native iOS mobile app.'
                )
            },
        )
        assert re_res.status_code == 200
        assert re_res.json()['project']['revision'] == 3
        assert re_res.json()['summary']['out_of_scope_count'] == 1

        # Clarification draft + What-If simulator (non-mutating)
        draft = client.post(
            f'/api/v1/projects/{pid}/clarifications/draft',
            headers=headers_a,
            json={'tone': 'formal', 'question_ids': [], 'include_tbc_fields': True},
        )
        assert draft.status_code == 200
        assert 'Dear ' in draft.json()['body']

        sim = client.post(
            f'/api/v1/projects/{pid}/simulate',
            headers=headers_a,
            json={'scenario_prompt': 'Cut launch timeline by 40% without changing scope'},
        )
        assert sim.status_code == 200
        assert sim.json()['readiness_delta'] < 0
        assert client.get(f'/api/v1/projects/{pid}', headers=headers_a).json()['revision'] == 3

        # ReportLab A4 PDF export + audit log
        pdf_res = client.post(f'/api/v1/projects/{pid}/export/pdf', headers=headers_a)
        assert pdf_res.status_code == 200
        assert pdf_res.headers['content-type'] == 'application/pdf'
        assert pdf_res.content.startswith(b'%PDF')
        assert len(pdf_res.content) > 1500

        exports = client.get('/api/v1/exports', headers=headers_a)
        assert exports.status_code == 200
        assert len(exports.json()) == 1

        # Delete
        assert client.delete(f'/api/v1/projects/{pid}', headers=headers_a).status_code == 204
        assert client.get(f'/api/v1/projects/{pid}', headers=headers_a).status_code == 404
    finally:
        app.dependency_overrides.clear()
        Base.metadata.drop_all(bind=create_engine(f'sqlite:///{(tmp_path / "integration.db").as_posix()}'))
