# OncologyAI: Patient + Doctor portals with real AI skin-lesion screening

**React (Vite) frontend + Flask API + MongoDB**, with a trained EfficientNetB0 (HAM10000) image model.

| Portal | Who | Pages |
|---|---|---|
| Patient | registers with email/password, chooses a doctor | Dashboard, Skin Screening (upload + AI result + history), My Appointments (book / reschedule / cancel), My Profile (medical information) |
| Doctor | existing doctor portal | Dashboard, My Patients (profile, medical history, patient-reported risk factors, AI results, image, history), My Appointments (confirm / complete / cancel) |

## Run it locally

Requirements: Python 3.10-3.12, Node 18+, a MongoDB server (e.g. `docker run -d -p 27017:27017 --name mongo mongo:7`, or an Atlas URI in `backend/.env`).

```bash
# Terminal 1 - API (http://localhost:5000)
cd backend
python -m venv .venv && source .venv/bin/activate     # Windows: .venv\Scripts\activate
pip install -r requirements.txt                        # includes TensorFlow (large download)
cp .env.example .env                                   # set MONGO_URI if needed
python seed.py                                         # demo doctor + demo patient (no fake predictions)
flask run --debug

# Terminal 2 - frontend (http://localhost:5173)
cd frontend
npm install
npm run dev
```

Demo logins: doctor `dr.ahmed@oncologyai.test` / `Doctor@123`, patient `mona@oncologyai.test` / `Patient@123`.
The first AI analysis loads the model (a few seconds); later ones are fast.

Tests: `cd backend && python -m pytest tests -q` (35 tests, in-memory MongoDB, real model).

## How the AI is connected

* `backend/ai_service.py` loads `models/ham10000_efficientnetb0.keras` with Keras. The class codes, readable names,
  image size (300) and recorded test accuracy are in `models/ham10000_efficientnetb0.json`. If you retrain, replace
  both files (or set `MODEL_PATH`; the `.json` must sit beside the model with the same name).
* Pre-processing matches the network: RGB, 300x300 (bilinear), float32 0-255 (the model rescales internally).
  EXIF rotation is applied because phone photos need it.
* `models/skin_lesion_results.pkl` (training results) is used to confirm the LabelEncoder class order equals the model's.
* `POST /api/me/screenings` (patient only) validates the photo, runs the model, stores the image under
  `instance/uploads/scans/` and the result **inside that patient's MongoDB document** (`patients.screenings[]`):
  predicted class, all 7 probabilities, risk level, model version, and the patient's questionnaire answers.
  If the model cannot run the API answers 503 and saves nothing. Nothing is ever simulated.
* Risk level = triage rule on the real probabilities: **High** if the top class is akiec/bcc/mel or their combined
  probability >= 0.50; **Medium** if >= 0.20; else **Low**. Thresholds are in `.env`; they are NOT clinically validated.

## API additions (all JSON; unsafe methods need header `X-Requested-With: fetch`)

Patient only: `GET/PUT /api/me/profile`, `GET /api/me/medical-schema`, `GET /api/doctors`, `GET/POST /api/me/screenings`,
`GET /api/me/screenings/<id>[/image]`, `GET/POST /api/me/appointments`, `PATCH /api/me/appointments/<id>`, `GET /api/me/dashboard`.
Doctor only (own patients): `GET /api/patients/<id>/screenings`, `GET /api/patients/<id>/screenings/<sid>/image`.
Any logged-in user: `GET /api/ai/status`. Registration takes `role` = `patient` | `doctor` (patients also send `age`, `gender`).
Existing doctor endpoints now answer 403 to patient accounts.

## Data model

`users` (`role`: doctor | patient), `patients` (doctor-managed records; self-registered patients also have `user_id`,
`doctor_id` = chosen doctor, `medical_profile`, embedded `screenings` and `examinations`), `appointments`, `password_resets`,
`counters`. The questionnaire is `backend/data/medical_form.json` (exported unchanged from your screening form) and is
both rendered by the frontend and used to validate answers on the server.

## Known limits (read these)

1. **There is no clinical model.** `skin_lesion_results.pkl` contains metrics, history, class weights, a LabelEncoder and
   test lesion IDs. It is not a predictor. Patient answers (age, sex, location, ABCDE changes, risk factors) are stored
   and shown to the doctor but do **not** affect the AI result. The UI says so.
2. The image model was trained on dermoscopy images (HAM10000). Phone photos are a different domain; real-world accuracy is unknown.
3. Two training artefacts disagree: the model's metadata reports test accuracy 0.833, the results pickle 0.774 (and names
   `best_skin_lesion_model.keras`). They may come from different runs. The UI shows that figure.
4. Anyone can self-register as a doctor, and patients can pick any doctor. Add doctor verification before real use.
5. Google/Apple sign-in still creates doctor accounts only (hidden on patient registration).
6. Not run against a real MongoDB server or in a real browser here (tests use mongomock; the frontend was built and
   the API exercised over HTTP). Please click through once on your machine.
