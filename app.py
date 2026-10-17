"""Alheri programme API and production UI. Times are West Africa Time."""
import io
import os
import secrets
import tempfile
from datetime import datetime, date, time, timedelta
from pathlib import Path
from xml.sax.saxutils import escape
from zoneinfo import ZoneInfo

from dotenv import load_dotenv
from flask import Flask, jsonify, request, send_file, render_template, session
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font, PatternFill, Alignment
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / 'data'
PROGRAM_FILE = DATA_DIR / 'program.xlsx'
load_dotenv(BASE_DIR / '.env')
TZ = ZoneInfo('Africa/Lagos')
app = Flask(__name__)
app.secret_key = os.environ.get('FLASK_SECRET') or secrets.token_hex(32)
app.config.update(MAX_CONTENT_LENGTH=5 * 1024 * 1024, SESSION_COOKIE_HTTPONLY=True, SESSION_COOKIE_SAMESITE='Lax', SESSION_COOKIE_SECURE=os.getenv('COOKIE_SECURE') == '1')
limiter = Limiter(app=app, key_func=get_remote_address, default_limits=[], storage_uri=os.getenv('RATELIMIT_STORAGE_URI', 'memory://'))


def parse_workbook(source):
    wb = load_workbook(source, read_only=True, data_only=True)
    try:
        ws = wb.active
        if ws.max_row and ws.max_row > 5001:
            raise ValueError('Please use a programme with no more than 5,000 rows.')
        rows = ws.iter_rows(values_only=True)
        headers = [str(x or '').strip().lower() for x in next(rows, [])]
        required = ['date', 'time', 'event', 'details']
        if not all(x in headers for x in required):
            raise ValueError('The workbook needs Date, Time, Event and Details columns.')
        events = []
        for row_no, row in enumerate(rows, 2):
            r = dict(zip(headers, row))
            if not any(v is not None and str(v).strip() for v in row):
                continue
            if not r.get('event') or not str(r['event']).strip():
                continue
            try:
                d = r.get('date')
                if isinstance(d, datetime): d = d.date()
                elif not isinstance(d, date): d = date.fromisoformat(str(d).split(' ')[0])
                t = r.get('time')
                if isinstance(t, datetime): t = t.time()
                elif not isinstance(t, time): t = time.fromisoformat(str(t))
                dt = datetime.combine(d, t, TZ)
            except (ValueError, TypeError):
                raise ValueError(f'Row {row_no}: use a valid date (YYYY-MM-DD) and time (HH:MM).')
            clean = lambda key: str(r.get(key) or '').strip()[:5000]
            events.append({'id': f'{d}-{row_no}', 'date': str(d), 'time': dt.isoformat(), 'time_str': dt.strftime('%Y-%m-%d %H:%M'), 'event': clean('event'), 'details': clean('details'), 'more_details': clean('more details')})
        if not events:
            raise ValueError('No events found. Add at least one event with a date, time and title.')
        return sorted(events, key=lambda e: e['time'])
    finally:
        wb.close()


@app.get('/')
@app.get('/programme')
@app.get('/about')
@app.get('/community')
@app.get('/visit')
@app.get('/admin/upload')
def index():
    return render_template('index.html')


@app.get('/events.json')
def events_json():
    try:
        response = jsonify(parse_workbook(PROGRAM_FILE))
        wb = load_workbook(PROGRAM_FILE, read_only=True)
        response.headers['X-Programme-Sample'] = 'true' if wb.properties.title == 'Alheri demonstration programme' else 'false'
        wb.close()
        response.headers['Cache-Control'] = 'no-store'
        return response
    except Exception:
        app.logger.exception('Could not read programme')
        return jsonify(error='The programme is temporarily unavailable. Please try again.'), 503


@app.get('/api/session')
def session_info():
    if 'csrf' not in session: session['csrf'] = secrets.token_urlsafe(32)
    return jsonify(csrf=session['csrf'])


@app.post('/api/upload')
@app.post('/admin/upload')
@limiter.limit('6 per minute')
def admin_upload():
    if not secrets.compare_digest(request.headers.get('X-CSRF-Token', ''), session.get('csrf', secrets.token_urlsafe(32))):
        return jsonify(error='Your session expired. Refresh this page and try again.'), 403
    password = os.environ.get('ADMIN_PASSWORD')
    if not password:
        return jsonify(error='Uploads are disabled until the server administrator sets ADMIN_PASSWORD.'), 503
    if not secrets.compare_digest(request.form.get('password', ''), password):
        return jsonify(error='Incorrect admin password. Please try again.'), 401
    file = request.files.get('file')
    if not file or not (file.filename or '').lower().endswith('.xlsx'):
        return jsonify(error='Choose an Excel workbook in .xlsx format.'), 400
    temp_path = None
    try:
        # Validate before replacing the current programme; replacement is atomic.
        with tempfile.NamedTemporaryFile(dir=DATA_DIR, suffix='.xlsx', delete=False) as tmp:
            temp_path = Path(tmp.name)
            file.save(tmp)
        events = parse_workbook(temp_path)
        os.replace(temp_path, PROGRAM_FILE)
        return jsonify(message=f'Programme published successfully. {len(events)} events are now available.', count=len(events))
    except ValueError as e:
        return jsonify(error=str(e)), 400
    except Exception:
        app.logger.exception('Invalid workbook upload')
        return jsonify(error='This workbook could not be opened. Save it as .xlsx and try again.'), 400
    finally:
        if temp_path and temp_path.exists(): temp_path.unlink()


@app.errorhandler(413)
def too_large(_):
    return jsonify(error='The file is too large. Choose an Excel file smaller than 5 MB.'), 413


@app.errorhandler(429)
def too_many(_):
    return jsonify(error='Too many attempts. Please wait one minute and try again.'), 429


@app.get('/download_template')
def download_template():
    wb = Workbook()
    ws = wb.active
    ws.title = 'Programme'
    ws.append(['Date', 'Time', 'Event', 'Details', 'More details'])
    today = datetime.now(TZ).date()
    sunday = today + timedelta(days=(6 - today.weekday()) % 7)
    ws.append([str(sunday), '09:00', 'Welcome & opening prayer', 'A moment to prepare our hearts.', 'Welcome to Alheri Baptist Church.'])
    ws.append([str(sunday), '09:10', 'Praise & worship', 'Lift your voice in worship.', 'Led by the worship team.'])
    for cell in ws[1]:
        cell.font = Font(color='FFFFFF', bold=True)
        cell.fill = PatternFill('solid', fgColor='35433B')
    for col, width in [('A', 16), ('B', 12), ('C', 34), ('D', 48), ('E', 60)]: ws.column_dimensions[col].width = width
    ws.freeze_panes = 'A2'
    output = io.BytesIO()
    wb.save(output)
    output.seek(0)
    return send_file(output, as_attachment=True, download_name='alheri_programme_template.xlsx', mimetype='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')


@app.get('/download_pdf')
def download_pdf():
    try:
        events = parse_workbook(PROGRAM_FILE)
    except Exception:
        return jsonify(error='The programme could not be exported. Please try again later.'), 503
    selected_date = request.args.get('date')
    if selected_date: events = [e for e in events if e['date'] == selected_date]
    if not events: return jsonify(error='No programme found for this date.'), 404
    output = io.BytesIO()
    styles = getSampleStyleSheet()
    styles['Title'].textColor = colors.HexColor('#35433b')
    styles['Normal'].leading = 15
    doc = SimpleDocTemplate(output, pagesize=A4, title='Alheri Baptist Church — Order of Service', leftMargin=42, rightMargin=42, topMargin=45, bottomMargin=45)
    content = [Paragraph('ALHERI BAPTIST CHURCH', styles['Title']), Spacer(1, 12), Paragraph('Sunday Order of Service', styles['Heading2']), Paragraph('Gather in faith. Grow in grace.', styles['Normal']), Spacer(1, 24)]
    rows = [['TIME · WAT', 'ORDER OF SERVICE']]
    for ev in events:
        dt = datetime.fromisoformat(ev['time'])
        rows.append([Paragraph(dt.strftime('%d %b %Y<br/>%I:%M %p'), styles['Normal']), Paragraph(f"<b>{escape(ev['event'])}</b><br/>{escape(ev['details'])}", styles['Normal'])])
    table = Table(rows, colWidths=[110, A4[0] - 84 - 110], repeatRows=1)
    table.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),colors.HexColor('#35433b')),('TEXTCOLOR',(0,0),(-1,0),colors.white),('FONTNAME',(0,0),(-1,0),'Helvetica-Bold'),('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),14),('RIGHTPADDING',(0,0),(-1,-1),14),('TOPPADDING',(0,0),(-1,-1),14),('BOTTOMPADDING',(0,0),(-1,-1),14),('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.HexColor('#f4f3ed'),colors.white]),('LINEBELOW',(0,1),(-1,-1),0.5,colors.HexColor('#ddddcf'))]))
    content.extend([table, Spacer(1,24), Paragraph('Let all that you do be done in love. — 1 Corinthians 16:14',styles['Normal'])])
    doc.build(content)
    output.seek(0)
    return send_file(output, mimetype='application/pdf', as_attachment=True, download_name=f'alheri-programme-{selected_date or "all"}.pdf')


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=int(os.getenv('PORT', '5000')), debug=False, threaded=True)
