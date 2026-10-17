import io
import os
import sys
import tempfile
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import app as server
from openpyxl import Workbook


def workbook(rows=None, headers=None):
    wb=Workbook();ws=wb.active
    ws.append(headers or ['Date','Time','Event','Details','More details'])
    for row in rows or [['2026-10-18','09:00','Welcome','Hello','Extra context']]: ws.append(row)
    stream=io.BytesIO();wb.save(stream);stream.seek(0);return stream


class ProgrammeTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.old_file,self.old_dir=server.PROGRAM_FILE,server.DATA_DIR
        server.DATA_DIR=Path(self.tmp.name)
        server.PROGRAM_FILE=server.DATA_DIR/'program.xlsx'
        server.PROGRAM_FILE.write_bytes(workbook().getvalue())
        self.old_password=os.environ.get('ADMIN_PASSWORD')
        os.environ['ADMIN_PASSWORD']='test-only-password'
        server.app.config['TESTING']=True
        server.limiter.reset()
        self.client=server.app.test_client()
        self.csrf=self.client.get('/api/session').json['csrf']
    def tearDown(self):
        server.PROGRAM_FILE,server.DATA_DIR=self.old_file,self.old_dir
        if self.old_password is None:os.environ.pop('ADMIN_PASSWORD',None)
        else:os.environ['ADMIN_PASSWORD']=self.old_password
        self.tmp.cleanup()
    def upload(self,stream=None,password='test-only-password',token=True,name='programme.xlsx'):
        return self.client.post('/api/upload',data={'password':password,'file':(stream or workbook(),name)},headers={'X-CSRF-Token':self.csrf} if token else {})
    def test_public_routes(self):
        for path in ['/', '/programme', '/about', '/community', '/visit', '/admin/upload']:
            self.assertEqual(self.client.get(path).status_code,200)
        r=self.client.get('/events.json');self.assertEqual(r.status_code,200)
        self.assertEqual(r.json[0]['more_details'],'Extra context')
        self.assertTrue(r.json[0]['time'].endswith('+01:00'))
    def test_pdf_and_template(self):
        r=self.client.get('/download_pdf?date=2026-10-18')
        self.assertEqual(r.status_code,200);self.assertTrue(r.data.startswith(b'%PDF'))
        self.assertEqual(self.client.get('/download_pdf?date=2026-10-19').status_code,404)
        t=self.client.get('/download_template');self.assertEqual(t.status_code,200)
        self.assertGreater(len(server.parse_workbook(io.BytesIO(t.data))),0)
    def test_reject_password_and_csrf(self):
        self.assertEqual(self.upload(password='wrong').status_code,401)
        self.assertEqual(self.upload(token=False).status_code,403)
    def test_bad_workbook_does_not_replace_good(self):
        before=server.PROGRAM_FILE.read_bytes()
        r=self.upload(io.BytesIO(b'not a spreadsheet'))
        self.assertEqual(r.status_code,400)
        self.assertEqual(before,server.PROGRAM_FILE.read_bytes())
    def test_valid_upload_replaces_programme(self):
        r=self.upload(workbook([['2026-10-25','10:00','New service','New details','Full details']]))
        self.assertEqual(r.status_code,200)
        self.assertEqual(self.client.get('/events.json').json[0]['event'],'New service')
    def test_validation_and_extension(self):
        self.assertEqual(self.upload(workbook([['bad date','09:00','Test','Details','']])).status_code,400)
        self.assertEqual(self.upload(name='test.xls').status_code,400)
        self.assertEqual(self.upload(workbook(headers=['Wrong','Time','Event','Details'])).status_code,400)
    def test_sorting_and_blank_rows(self):
        rows=[['2026-10-18','10:00','Second','',''],[None,None,None,None,None],['2026-10-18','09:00','First','','']]
        events=server.parse_workbook(workbook(rows))
        self.assertEqual([e['event'] for e in events],['First','Second'])
    def test_script_like_content_remains_plain_data(self):
        self.upload(workbook([['2026-10-18','09:00','<script>alert(1)</script>','<b>test</b>','Text']]))
        self.assertEqual(self.client.get('/events.json').json[0]['event'],'<script>alert(1)</script>')
        self.assertEqual(self.client.get('/download_pdf').status_code,200)
    def test_upload_rate_limit(self):
        for _ in range(6): self.assertEqual(self.upload(password='wrong').status_code,401)
        self.assertEqual(self.upload(password='wrong').status_code,429)
    def test_missing_admin_password_disables_upload(self):
        os.environ.pop('ADMIN_PASSWORD',None)
        self.assertEqual(self.upload().status_code,503)

if __name__=='__main__':unittest.main(verbosity=2)
