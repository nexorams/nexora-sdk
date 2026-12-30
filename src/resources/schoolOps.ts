import { HttpClient } from '../http/client.js';
import { RequestOptions } from '../types/index.js';

/** One part of the school's management system the Developer API reaches (GET /school-ops). */
export interface SchoolOperation {
  resource: string;
  title: string;
  module: string;
  family: string;
  does: string;
  read: string[];
  write: string[];
  path: string;
}

export interface SchoolOpsCallOptions extends RequestOptions {
  /** Run the call as this student of the school (sit an exam, read their own fees and report card). */
  actAsStudent?: string;
}

/**
 * School operations: admissions, students, classes, attendance, timetables, CBT, results and report cards, fees, messaging, library,
 * transport, hostel and payroll. Each call is answered by the school's own route with the school's own rules.
 *
 *   const school = nexora.schoolOps;
 *   const cls = await school.post('classes', '', { name: 'JSS 1', section: 'A', capacity: 40 });
 *   await school.resource('students').post('', { firstName: 'Ada', lastName: 'Obi', classId: cls.data._id });
 *   const asAda = school.asStudent(adaId);
 *   await asAda.post('cbt', `exams/${examId}/start`, {});
 */
export class SchoolOpsResource {
  constructor(private readonly http: HttpClient, private readonly defaults: SchoolOpsCallOptions = {}) {}

  private merge(options?: SchoolOpsCallOptions): RequestOptions {
    const { actAsStudent, ...rest } = { ...this.defaults, ...(options || {}) };
    const headers = { ...(this.defaults.headers || {}), ...(options?.headers || {}) };
    if (actAsStudent) headers['X-Act-As-Student'] = actAsStudent;
    return { ...rest, headers };
  }

  private url(resource: string, path: string): string {
    const rest = String(path || '').replace(/^\/+/, '');
    return `/school-ops/${encodeURIComponent(resource)}${rest ? `/${rest.split('/').map(encodeURIComponent).join('/')}` : ''}`;
  }

  /** What can be reached, with the module and the permissions each part needs. */
  public async catalog(options?: RequestOptions): Promise<SchoolOperation[]> {
    return this.http.get<SchoolOperation[]>('/school-ops', options);
  }

  public async get<T = any>(resource: string, path = '', options?: SchoolOpsCallOptions): Promise<T> {
    return this.http.get<T>(this.url(resource, path), this.merge(options));
  }
  public async post<T = any>(resource: string, path = '', body: unknown = {}, options?: SchoolOpsCallOptions): Promise<T> {
    return this.http.post<T>(this.url(resource, path), body, this.merge(options));
  }
  public async put<T = any>(resource: string, path = '', body: unknown = {}, options?: SchoolOpsCallOptions): Promise<T> {
    return this.http.put<T>(this.url(resource, path), body, this.merge(options));
  }
  public async patch<T = any>(resource: string, path = '', body: unknown = {}, options?: SchoolOpsCallOptions): Promise<T> {
    return this.http.patch<T>(this.url(resource, path), body, this.merge(options));
  }
  public async delete<T = any>(resource: string, path = '', options?: SchoolOpsCallOptions): Promise<T> {
    return this.http.delete<T>(this.url(resource, path), this.merge(options));
  }

  /** The same calls, run as one student of the school. */
  public asStudent(studentId: string): SchoolOpsResource {
    return new SchoolOpsResource(this.http, { ...this.defaults, actAsStudent: studentId });
  }

  /** One resource, so a call reads `students.post('', {...})`. */
  public resource(resource: string) {
    return {
      get: <T = any>(path = '', o?: SchoolOpsCallOptions) => this.get<T>(resource, path, o),
      post: <T = any>(path = '', body: unknown = {}, o?: SchoolOpsCallOptions) => this.post<T>(resource, path, body, o),
      put: <T = any>(path = '', body: unknown = {}, o?: SchoolOpsCallOptions) => this.put<T>(resource, path, body, o),
      patch: <T = any>(path = '', body: unknown = {}, o?: SchoolOpsCallOptions) => this.patch<T>(resource, path, body, o),
      delete: <T = any>(path = '', o?: SchoolOpsCallOptions) => this.delete<T>(resource, path, o),
    };
  }
}
