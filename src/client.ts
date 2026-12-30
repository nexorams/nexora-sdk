import { NexoraError } from './errors/NexoraError.js';
import { HttpClient } from './http/client.js';
import { CloudEntityClient, CloudResource } from './resources/cloud.js';
import { CompanyResource } from './resources/company.js';
import { WebhookDeliveriesResource } from './resources/deliveries.js';
import { DomainsResource } from './resources/domains.js';
import { HospitalResource } from './resources/hospital.js';
import { HotelResource } from './resources/hotel.js';
import { ModulesResource } from './resources/modules.js';
import { OrganizationsResource } from './resources/organizations.js';
import { PharmacyResource } from './resources/pharmacy.js';
import { PlansResource } from './resources/plans.js';
import { ProjectResource } from './resources/project.js';
import { SchoolResource } from './resources/school.js';
import { SchoolOpsResource } from './resources/schoolOps.js';
import { SubscriptionsResource } from './resources/subscriptions.js';
import { UsageResource } from './resources/usage.js';
import { UsersResource } from './resources/users.js';
import { WebhooksResource } from './resources/webhooks.js';
import { Environment, NexoraClientOptions } from './types';

export class Nexora {
  public readonly apiKey: string;
  /** True when authenticated as a Marketplace app installation (organization-scoped, permission-granted). */
  public readonly isInstallationToken: boolean;
  public readonly environment: Environment;
  public readonly baseUrl: string;

  public readonly project: ProjectResource;
  /** The school's whole management system by code: students, classes, CBT, results, fees and more. */
  public readonly schoolOps: SchoolOpsResource;
  public readonly organizations: OrganizationsResource;
  public readonly users: UsersResource;
  public readonly modules: ModulesResource;
  public readonly plans: PlansResource;
  public readonly subscriptions: SubscriptionsResource;
  public readonly domains: DomainsResource;
  public readonly webhooks: WebhooksResource;
  public readonly deliveries: WebhookDeliveriesResource;
  public readonly usage: UsageResource;
  public readonly cloud: CloudResource;

  // Sector Domain Resources
  public readonly school: SchoolResource;
  public readonly hospital: HospitalResource;
  public readonly hotel: HotelResource;
  public readonly pharmacy: PharmacyResource;
  public readonly company: CompanyResource;

  // Ergonomic aliases for canonical sector resources. These do not duplicate
  // business logic; each points at the corresponding sector implementation.
  public readonly students: SchoolResource['students'];
  public readonly attendance: SchoolResource['attendance'];
  /** Shortcut for `school.parents` (Parent Portal accounts and parent-student links). */
  public readonly parents: SchoolResource['parents'];
  public readonly patients: HospitalResource['patients'];
  public readonly appointments: HospitalResource['appointments'];
  public readonly rooms: HotelResource['rooms'];
  public readonly reservations: HotelResource['reservations'];
  public readonly products: PharmacyResource['products'];
  public readonly employees: CompanyResource['employees'];
  public readonly payroll: CompanyResource['payroll'];

  private readonly http: HttpClient;

  constructor(options: NexoraClientOptions) {
    const dynamic = !!(options && typeof options.getAccessToken === 'function');
    if (!options || (!options.apiKey && !options.accessToken && !dynamic)) {
      throw new NexoraError({
        message: 'An API key, installation access token, or getAccessToken function is required to initialize the Nexora SDK.',
        code: 'MISSING_API_KEY',
        status: 400,
      });
    }
    if ([options.apiKey, options.accessToken, dynamic ? 'x' : undefined].filter(Boolean).length > 1) {
      throw new NexoraError({ message: 'Provide only one of apiKey, accessToken or getAccessToken.', code: 'CONFLICTING_CREDENTIALS', status: 400 });
    }
    if (options.accessToken && !String(options.accessToken).trim().startsWith('nxi_')) {
      throw new NexoraError({ message: "accessToken must be a Marketplace installation access token (starts with 'nxi_').", code: 'INVALID_API_KEY_FORMAT', status: 400 });
    }

    // A dynamic token source is for Marketplace apps: the token (nxi_…) is fetched, and renewed, per request.
    const key = dynamic ? 'nxi_dynamic' : String(options.apiKey || options.accessToken).trim();
    // Marketplace apps authenticate with an installation token (nxi_…) issued to one organization when
    // an admin installs the app. It is a different credential from a project API key (nx_test_/nx_live_).
    const isInstallationToken = key.startsWith('nxi_');
    if (!isInstallationToken && !key.startsWith('nx_test_') && !key.startsWith('nx_live_')) {
      throw new NexoraError({
        message: "Invalid API key prefix. Expected 'nx_test_' for sandbox, 'nx_live_' for live, or 'nxi_' for a Marketplace installation token.",
        code: 'INVALID_API_KEY_FORMAT',
        status: 400,
      });
    }
    if (isInstallationToken && options.organizationId) {
      throw new NexoraError({
        message: 'An installation token is bound to the organization that installed the app; do not pass organizationId.',
        code: 'ORGANIZATION_ID_NOT_ALLOWED',
        status: 400,
      });
    }

    this.apiKey = dynamic ? '' : key;          // never expose or store the live token on the client when it is provided on demand
    this.isInstallationToken = isInstallationToken;
    const inferredEnvironment: Environment = key.startsWith('nx_test_') ? 'sandbox' : 'live';
    if (options.environment) {
      const requestedEnvironment = String(options.environment).toLowerCase();
      const normalizedEnvironment = requestedEnvironment === 'test'
        ? 'sandbox'
        : requestedEnvironment === 'live'
          ? 'live'
          : requestedEnvironment === 'sandbox'
            ? 'sandbox'
            : null;
      if (!normalizedEnvironment) {
        throw new NexoraError({
          message: "Environment must be 'sandbox' or 'live'.",
          code: 'INVALID_ENVIRONMENT',
          status: 400,
        });
      }
      if (normalizedEnvironment !== inferredEnvironment) {
        throw new NexoraError({
          message: `Environment '${requestedEnvironment}' does not match the API key prefix.`,
          code: 'ENVIRONMENT_MISMATCH',
          status: 400,
        });
      }
    }
    this.environment = inferredEnvironment;

    // Default to the authoritative Nexora Developer API base URL
    const defaultBaseUrl = 'https://api.nexoragms.com/developer/v1';

    this.baseUrl = options.baseUrl ? options.baseUrl.replace(/\/+$/, '') : defaultBaseUrl;

    this.http = new HttpClient(
      dynamic ? options.getAccessToken! : this.apiKey,
      this.baseUrl,
      options.timeoutMs || 30000,
      options.organizationId,
      options.retry
    );

    this.project = new ProjectResource(this.http);
    this.schoolOps = new SchoolOpsResource(this.http);
    this.organizations = new OrganizationsResource(this.http);
    this.users = new UsersResource(this.http);
    this.modules = new ModulesResource(this.http);
    this.plans = new PlansResource(this.http);
    this.subscriptions = new SubscriptionsResource(this.http);
    this.domains = new DomainsResource(this.http);
    this.webhooks = new WebhooksResource(this.http);
    this.deliveries = new WebhookDeliveriesResource(this.http);
    this.usage = new UsageResource(this.http);
    this.cloud = new CloudResource(this.http, options.applicationId);

    // Sector Domain Resources
    this.school = new SchoolResource(this.http);
    this.hospital = new HospitalResource(this.http);
    this.hotel = new HotelResource(this.http);
    this.pharmacy = new PharmacyResource(this.http);
    this.company = new CompanyResource(this.http);

    this.students = this.school.students;
    this.attendance = this.school.attendance;
    this.parents = this.school.parents;
    this.patients = this.hospital.patients;
    this.appointments = this.hospital.appointments;
    this.rooms = this.hotel.rooms;
    this.reservations = this.hotel.reservations;
    this.products = this.pharmacy.products;
    this.employees = this.company.employees;
    this.payroll = this.company.payroll;
  }

  /**
   * Generic dynamic resource: `nexora.resources('members').list()` on the default Cloud application
   * (`applicationId` client option) or an explicit one.
   */
  public resources<T extends Record<string, unknown> = Record<string, unknown>>(entityKey: string, applicationId?: string): CloudEntityClient<T> {
    return this.cloud.entity<T>(entityKey, applicationId);
  }

  /**
   * Static helper to cryptographically verify incoming webhook signatures.
   */
  public static verifyWebhookSignature(
    payload: string | Buffer,
    header: string,
    secret: string,
    toleranceSeconds: number = 300
  ): boolean {
    return WebhooksResource.verifySignature(payload, header, secret, toleranceSeconds);
  }
}

// Named alias for convenience
export { Nexora as NexoraClient };
