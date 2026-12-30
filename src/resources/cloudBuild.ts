import { HttpClient } from '../http/client.js';
import type { RequestOptions } from '../types/index.js';

/** The parts of an application the builder defines. Each has the same five calls: list, create, get, update, delete. */
export type BuildKind = 'forms' | 'pages' | 'dashboards' | 'reports' | 'workflows' | 'roles';

export interface StarterTemplate {
  key: 'school' | 'hospital' | 'hotel' | 'pharmacy' | 'company' | 'blank' | string;
  title: string;
  description: string;
  entities: string[];
  roles: string[];
  workflows: number;
  counts: { entities: number; relationships: number; roles: number; workflows: number };
}

export interface TemplateApplyResult {
  template: string;
  application: { id: string; name: string; slug: string; status: string };
  items: Array<{ type: string; key: string; status: 'CREATED' | 'FAILED' | 'SKIPPED'; message?: string }>;
  counts: Record<string, number>;
  /** false when something could not be built (for example a plan limit); `items` says what and why. */
  complete: boolean;
}

export interface BuildLimits {
  entitlements: Record<string, unknown>;
  applicationsInUse: number;
}

/** One application you are building. */
export class BuildApplication {
  constructor(private readonly http: HttpClient, public readonly applicationId: string) {}
  private get base(): string { return `/cloud/build/applications/${this.applicationId}`; }

  get<T = any>(options?: RequestOptions): Promise<T> { return this.http.get<T>(this.base, options); }
  update<T = any>(changes: Record<string, unknown>, options?: RequestOptions): Promise<T> { return this.http.patch<T>(this.base, changes, options); }
  archive<T = any>(options?: RequestOptions): Promise<T> { return this.http.post<T>(`${this.base}/archive`, {}, options); }
  usage<T = any>(options?: RequestOptions): Promise<T> { return this.http.get<T>(`${this.base}/usage`, options); }

  // data model
  entities<T = any>(options?: RequestOptions): Promise<T> { return this.http.get<T>(`${this.base}/entities`, options); }
  createEntity<T = any>(input: { name: string; key?: string; description?: string }, options?: RequestOptions): Promise<T> { return this.http.post<T>(`${this.base}/entities`, input, options); }
  addField<T = any>(entityKey: string, field: Record<string, unknown>, options?: RequestOptions): Promise<T> { return this.http.post<T>(`${this.base}/entities/${entityKey}/fields`, field, options); }
  addRelationship<T = any>(entityKey: string, relationship: { key: string; label?: string; targetEntityKey: string; kind: 'MANY_TO_ONE' | 'ONE_TO_ONE' | 'ONE_TO_MANY' | 'MANY_TO_MANY'; required?: boolean }, options?: RequestOptions): Promise<T> {
    return this.http.post<T>(`${this.base}/entities/${entityKey}/relationships`, relationship, options);
  }
  /** A change stays a draft until it is committed. */
  commit<T = any>(entityKey: string, input: { acknowledgeRisks?: boolean } = {}, options?: RequestOptions): Promise<T> { return this.http.post<T>(`${this.base}/entities/${entityKey}/commit`, input, options); }

  // forms, pages, dashboards, reports, workflows, roles
  list<T = any>(kind: BuildKind, options?: RequestOptions): Promise<T> { return this.http.get<T>(`${this.base}/${kind}`, options); }
  create<T = any>(kind: BuildKind, input: Record<string, unknown>, options?: RequestOptions): Promise<T> { return this.http.post<T>(`${this.base}/${kind}`, input, options); }
  read<T = any>(kind: BuildKind, key: string, options?: RequestOptions): Promise<T> { return this.http.get<T>(`${this.base}/${kind}/${key}`, options); }
  change<T = any>(kind: BuildKind, key: string, input: Record<string, unknown>, options?: RequestOptions): Promise<T> { return this.http.put<T>(`${this.base}/${kind}/${key}`, input, options); }
  remove<T = any>(kind: BuildKind, key: string, options?: RequestOptions): Promise<T> { return this.http.delete<T>(`${this.base}/${kind}/${key}`, options); }
  /** Generate the standard form / list page of an entity. */
  generate<T = any>(kind: 'forms' | 'pages', input: Record<string, unknown>, options?: RequestOptions): Promise<T> { return this.http.post<T>(`${this.base}/${kind}/generate`, input, options); }
  navigation<T = any>(options?: RequestOptions): Promise<T> { return this.http.get<T>(`${this.base}/navigation`, options); }
  saveNavigation<T = any>(input: Record<string, unknown>, options?: RequestOptions): Promise<T> { return this.http.put<T>(`${this.base}/navigation`, input, options); }

  // the website (draft only: going live is a deliberate step in the Developer Portal)
  siteCatalogue<T = any>(options?: RequestOptions): Promise<T> { return this.http.get<T>(`${this.base}/site/catalogue`, options); }
  site<T = any>(options?: RequestOptions): Promise<T> { return this.http.get<T>(`${this.base}/site`, options); }
  applySiteTemplate<T = any>(key: string, options?: RequestOptions): Promise<T> { return this.http.post<T>(`${this.base}/site/template`, { key }, options); }
  /** Save the draft. Pass `expectedRevision` (the revision you read) so a newer save is never overwritten. */
  saveSite<T = any>(input: { blocks?: unknown[]; theme?: Record<string, unknown>; seo?: Record<string, unknown>; expectedRevision?: number }, options?: RequestOptions): Promise<T> { return this.http.put<T>(`${this.base}/site`, input, options); }
  siteEnquiries<T = any>(options?: RequestOptions): Promise<T> { return this.http.get<T>(`${this.base}/site/enquiries`, options); }

  // the assembled definition
  definition<T = any>(options?: RequestOptions): Promise<T> { return this.http.get<T>(`${this.base}/definition`, options); }
  validate<T = any>(options?: RequestOptions): Promise<T> { return this.http.post<T>(`${this.base}/definition/validate`, {}, options); }
  /** The portable blueprint of this application. */
  blueprint<T = any>(options?: RequestOptions): Promise<T> { return this.http.get<T>(`${this.base}/blueprint`, options); }

  // sandbox: try the application with test data
  sandbox<T = any>(options?: RequestOptions): Promise<T> { return this.http.get<T>(`${this.base}/sandbox`, options); }
  provisionSandbox<T = any>(options?: RequestOptions): Promise<T> { return this.http.post<T>(`${this.base}/sandbox`, {}, options); }
}

/**
 * Build a management system by code, the same way the Cloud builder does on screen. Test keys only (scopes builder:read / builder:write);
 * nothing is published.
 *
 *   const { application } = await nexora.cloud.build.applyTemplate('school', { name: 'Greenfield School' });
 *   const app = nexora.cloud.build.app(application.id);
 *   await app.createEntity({ name: 'Club', key: 'club' });
 */
export class CloudBuildResource {
  constructor(private readonly http: HttpClient) {}

  /** Starter templates: school, hospital, hotel, pharmacy, company, blank. */
  templates(options?: RequestOptions): Promise<StarterTemplate[]> { return this.http.get<StarterTemplate[]>('/cloud/build/templates', options); }
  applyTemplate(key: StarterTemplate['key'], input: { name?: string; description?: string; slug?: string } = {}, options?: RequestOptions): Promise<TemplateApplyResult> {
    return this.http.post<TemplateApplyResult>(`/cloud/build/templates/${encodeURIComponent(key)}/apply`, input, options);
  }
  /** What your plan allows (applications, entities per application, fields, roles ...), before you hit a limit. */
  limits(options?: RequestOptions): Promise<BuildLimits> { return this.http.get<BuildLimits>('/cloud/build/limits', options); }

  applications(options?: RequestOptions): Promise<any> { return this.http.get('/cloud/build/applications', options); }
  create<T = any>(input: { name: string; description?: string; category?: string; customOrganizationType?: string }, options?: RequestOptions): Promise<T> { return this.http.post<T>('/cloud/build/applications', input, options); }
  app(applicationId: string): BuildApplication { return new BuildApplication(this.http, applicationId); }

  /** Whole-application import: inspect first (nothing is written), then import with the plan token. */
  inspectBlueprint<T = any>(input: Record<string, unknown>, options?: RequestOptions): Promise<T> { return this.http.post<T>('/cloud/build/blueprints/inspect', input, options); }
  importBlueprint<T = any>(input: Record<string, unknown>, options?: RequestOptions): Promise<T> { return this.http.post<T>('/cloud/build/blueprints/import', input, options); }
}
