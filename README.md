# Module Admin

Module Admin is a course management portal built with Angular 22, Bootstrap 5, Java 17 and Spring Boot. PostgreSQL stores academic records. Redis holds refresh tokens.

[Watch the original demo](https://www.youtube.com/watch?v=Ja4ByimjfvY)

## Workspaces

| Role | Main tasks |
| --- | --- |
| Administrator | Search and manage courses, create accounts, assign roles, configure permissions, assign teachers and review enrollments. |
| Teacher | Select an assigned course, review its roster and save grades in batches. |
| Student | Enroll in courses and view grades and a credit-weighted average. |

The home page and navigation use the permissions returned at sign-in. Sign in again after a role change. Course types and teaching roles retain their existing database codes.

Grades range from 0 to 10 with up to two decimal places. The existing pass mark is 2.00. Confirm that threshold with your institution before using real grades. A zero counts toward the average. Pending grades do not. Blank cells in a batch leave existing grades unchanged.

## Local setup on Windows

Use PowerShell with Docker Desktop running Linux containers, JDK 17, Maven, Node.js 24 and npm. Start in the repository root. The following commands target a **new local database**. Skip schema creation for an existing installation. Hibernate validates the schema at startup.

### 1. Start PostgreSQL and Redis

```powershell
docker compose up -d
docker compose exec postgres_db pg_isready -U admin -d rbac_db
```

Once PostgreSQL accepts connections, load the schema and permissions in order.

```powershell
Get-Content -Raw db_table.sql | docker compose exec -T postgres_db psql -U admin -d rbac_db -v ON_ERROR_STOP=1 -1
Get-Content -Raw phan_quyen.sql | docker compose exec -T postgres_db psql -U admin -d rbac_db -v ON_ERROR_STOP=1 -1
```

The schema already includes the tables in the older `lien_ket.sql` and `audit_log.sql` scripts. The permission script creates roles and actions. It does not create accounts or promote an existing username.

### 2. Run the API locally

From CMD or PowerShell, run `.\backend\run-local.cmd` from the project root. The launcher reads the local PostgreSQL admin password from a Windows-encrypted SecureString at `%LOCALAPPDATA%\ModuleAdmin\postgres-admin.xml` if present. Otherwise it prompts for the password. The encrypted file belongs to the Windows user and machine that created it. The launcher ignores stale datasource settings and creates a temporary signing key unless `JWT_SECRET` is set. Sign in again after restarting with a new key.

The Compose password applies when PostgreSQL first initializes an empty volume. An existing database retains its own password. Keep the volume intact if authentication fails.

Alternatively, use PowerShell 7 with a private JWT signing key of at least 32 random bytes. Keep these values out of source control.

```powershell
$env:SPRING_DATASOURCE_URL = 'jdbc:postgresql://localhost:5433/rbac_db'
$env:SPRING_DATASOURCE_USERNAME = 'admin'
$env:SPRING_DATASOURCE_PASSWORD = Read-Host 'Local PostgreSQL password' -MaskInput
$env:JWT_SECRET = Read-Host 'Local JWT signing key' -MaskInput
mvn -f backend/pom.xml spring-boot:run
```

Use PowerShell 7 for `-MaskInput`. Redis listens on localhost port 6379. The API runs at `http://localhost:8080/api`.

### 3. Create the first local administrator

In another PowerShell 7 terminal at the project root, register an account. Continue only if registration succeeds and returns the new account ID.

```powershell
$body = @{ username = 'localadmin'; password = Read-Host 'New password' -MaskInput } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:8080/api/users/register -ContentType application/json -Body $body
docker compose exec postgres_db psql -U admin -d rbac_db
```

In psql, replace `NEW_ACCOUNT_UUID` with that ID and run the following SQL. Check that one row was inserted, then exit with `\q`.

```sql
INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM users u CROSS JOIN roles r
WHERE u.id = 'NEW_ACCOUNT_UUID' AND u.username = 'localadmin' AND r.name = 'ADMIN';
```

### 4. Start the frontend

```powershell
Set-Location frontend
npm ci
npm start
```

Open [Module Admin](http://localhost:4200) and sign in. Use **Users** to create teacher and student accounts and assign their roles. Create a course, assign a teacher, enroll a student, then enter a grade and check the student's transcript.

## Verification

Run the following from the repository root. The full Spring context test also needs the configured local database and Redis.

```powershell
mvn -f backend/pom.xml -Dtest=GradeTest package
Set-Location frontend
npm test -- --watch=false
npm run build
```

Development and production API addresses are in `frontend/src/environments`. Both should include the `/api` prefix. Review database credentials, allowed origins and signing keys before deployment.
