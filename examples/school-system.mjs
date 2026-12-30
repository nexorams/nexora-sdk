/**
 * A complete school by code, in TEST mode: enrol students, run a CBT exam, release results, print a report card and record a fee payment.
 *
 *   NEXORA_API_KEY=nx_test_...  NEXORA_ORGANIZATION_ID=<school id>  node examples/school-system.mjs
 *   (without NEXORA_ORGANIZATION_ID the script creates a TEST school first; set NEXORA_OWNER_EMAIL to the address that should own it)
 *
 * The key needs: school:read school:write cbt:read cbt:write results:read results:write fees:read fees:write modules:write (plus organizations:write when it creates the school).
 * Nothing here sends money, e-mail or SMS. Run it against a TEST school only: it creates a class, a subject, two students, an exam and a fee.
 */
import { Nexora } from '../dist/esm/index.js';

const apiKey = process.env.NEXORA_API_KEY;
if (!apiKey || !apiKey.startsWith('nx_test_')) throw new Error('Set NEXORA_API_KEY to an nx_test_ key.');
const step = (label, value) => console.log(`✔ ${label}${value ? `: ${value}` : ''}`);
const baseOptions = { apiKey, ...(process.env.NEXORA_BASE_URL ? { baseUrl: process.env.NEXORA_BASE_URL } : {}) };

// 0. the school: use the one you give, or create a TEST school (the owner receives an activation link; you never see a password)
let organizationId = process.env.NEXORA_ORGANIZATION_ID;
if (!organizationId) {
  const ownerEmail = process.env.NEXORA_OWNER_EMAIL;
  if (!ownerEmail) throw new Error('Set NEXORA_ORGANIZATION_ID to a TEST school, or NEXORA_OWNER_EMAIL so the script can create one.');
  const created = await new Nexora(baseOptions).organizations.create({
    name: 'Greenfield Academy (test)', type: 'school', country: 'NG', state: 'Lagos', city: 'Ikeja',
    owner: { firstName: 'Ada', lastName: 'Owner', email: ownerEmail },
  });
  organizationId = created.organizationId ?? created.organization?.id ?? created.organization?._id ?? created.id ?? created._id;
  if (!organizationId) throw new Error(`The school was created but the answer carried no organization id: ${JSON.stringify(created).slice(0, 200)}`);
  step('school created', organizationId);
}
const nexora = new Nexora({ ...baseOptions, organizationId });
const school = nexora.schoolOps;

// 1. switch on what the flow needs (students, classes and teachers are included in every school project)
for (const code of ['CBT', 'REPORT_CARDS', 'FEES', 'ATTENDANCE']) await nexora.project.enableModule(code);
step('modules active');

// 2. the year, a class, a subject, two students
await school.post('sessions', 'initialize');
const cls = await school.post('classes', '', { name: 'JSS 1', section: 'A', capacity: 40, academicYear: '2026/2027' });
const subject = await school.post('subjects', '', { name: 'Mathematics', code: 'MTH', classId: cls._id });
const ada = await school.post('students', '', { firstName: 'Ada', lastName: 'Obi', gender: 'female', dateOfBirth: '2012-03-04', classId: cls._id });
const bayo = await school.post('students', '', { firstName: 'Bayo', lastName: 'Ade', gender: 'male', dateOfBirth: '2012-05-04', classId: cls._id });
step('students enrolled', `${ada.firstName}, ${bayo.firstName}`);

// 3. a CBT exam: questions start as drafts and must be approved before the exam can be published
const exam = await school.post('exams', '', {
  title: 'Maths CA', subject: subject._id, classId: 'JSS 1', durationMinutes: 30, totalMarks: 10, passMark: 5,
  startTime: new Date(Date.now() - 60_000).toISOString(), endTime: new Date(Date.now() + 3_600_000).toISOString(), maxAttempts: 1, randomizeQuestions: true,
});
const q1 = await school.post('exams', `${exam._id}/questions`, { question: '2 + 2 = ?', questionType: 'mcq', options: ['3', '4', '5', '6'], correctAnswer: '4', marks: 5 });
const q2 = await school.post('exams', `${exam._id}/questions`, { question: '3 x 3 = ?', questionType: 'mcq', options: ['6', '9', '12', '8'], correctAnswer: '9', marks: 5 });
for (const q of [q1, q2]) await school.put('cbt', `questions/${q._id}/status`, { status: 'approved' });
await school.put('cbt', `exams/${exam._id}/publish`, {});
await school.post('course-registration', 'course-students/assign', { subjectId: subject._id, classId: cls._id, studentIds: [ada._id, bayo._id] });
step('exam published');

// 4. Ada sits the exam (the calls run as Ada); the paper never carries the answers
const asAda = school.asStudent(ada._id);
const paper = await asAda.post('cbt', `exams/${exam._id}/start`, {});
const correct = { '2 + 2 = ?': '4', '3 x 3 = ?': '9' };
const answers = paper.questions.map((q) => ({ questionId: q._id, selectedOption: q.options.find((o) => o.text === correct[q.question]).id }));
await asAda.post('cbt', `submissions/${paper.submissionId}/submit`, { answers });
step('exam submitted');

// 5. results stay hidden until the school releases them
await school.put('cbt', `exams/${exam._id}/release-results`, {});
const mine = await asAda.get('cbt', 'my-results');
step('Ada sees her result', `${mine[0].marksObtained}/${mine[0].totalMarks ?? 10} grade ${mine[0].grade}`);

// 6. continuous assessment and exam scores, approval, publication, report card
await school.post('grades', 'submit', { studentId: ada._id, classId: cls._id, subjectId: subject._id, caScore: 30, examScore: 50 });
await school.post('grades', 'review', { studentId: ada._id, classId: cls._id, subjectId: subject._id, action: 'approve' });
await school.post('grades', 'publish', { classId: cls._id, subjectId: subject._id });
await school.post('report-cards', 'release', { classId: cls._id, studentId: ada._id, studentIds: [ada._id] });
const card = await asAda.get('report-cards', 'student');
step('report card', `average ${card.averageScore}, grade ${card.overallGrade}`);
const snapshots = await school.get('report-cards', 'snapshots');
step('printable PDF', `GET /developer/v1/school-ops/report-cards/snapshots/${snapshots[0]._id}/pdf`);

// 7. fees: a structure, and a payment received in cash (recorded by staff; no card is charged)
const fee = await school.post('fees', '', { academicSession: '2026/2027', term: 'first', feeType: 'tuition', title: 'Tuition', amount: 50000, classId: 'JSS 1' });
const payment = await school.post('fees', 'admin/payments/manual', { studentId: ada._id, feeId: fee._id, amount: 50000, method: 'cash', reference: 'RCPT-1' });
step('fee payment recorded', payment.receiptNumber);
