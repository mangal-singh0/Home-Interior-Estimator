# Home Interior Estimator - Backend

Multi-tenant backend for Home Interior Estimation built with Spring Boot 3 + MongoDB.

## Features
- **Multi-tenancy**: Data isolation via `tenantId`.
- **Authentication**: Stateless JWT Auth.
- **Estimation Engine**: Formula-based BOM calculation using a safe Expression Evaluator.
- **Modules**: Categories, Units, Materials, Products, Recipes, Projects, Estimates.
- **Export**: PDF and CSV export support.

## Getting Started

### Prerequisites
- Java 17+
- MongoDB 4+ (Running on localhost:27017)

### Installation
1. Clone the repository.
   ```bash
   git clone <url>
   ```
2. Build the project.
   ```bash
   mvn clean install
   ```
3. Run the application.
   ```bash
   mvn spring-boot:run
   ```

### Seed Data
On first run, the application will create a default tenant and admin user:
- **Tenant Slug**: `demo`
- **Username**: `admin`
- **Password**: `admin123`

### API Documentation
Access Swagger UI at: http://localhost:8080/swagger-ui.html

## Authentication & Swagger Guide

### 1. Credentials
The default admin user created on startup is:
- **Username**: `admin`
- **Password**: `admin123`

### 2. Getting a Token
You must generate a JWT token to access the APIs.

**Option A: Using Swagger UI**
1. Ensure application is running (`mvn spring-boot:run`).
2. Go to [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html).
3. Find `POST /api/v1/auth/login`.
4. Execute with `{"username": "admin", "password": "admin123"}`.
5. Copy the `token` string from the response.

**Option B: Using Curl (Terminal)**
```bash
curl -X POST http://localhost:8080/api/v1/auth/login -H "Content-Type: application/json" -d "{\"username\": \"admin\", \"password\": \"admin123\"}"
```

### 3. Authorizing Swagger
1. Click the **Authorize** button at the top of Swagger UI.
2. Paste your token into the box.
3. Click **Authorize** -> **Close**.

Now you are logged in!

## Usage Flow
1. **Login**: POST `/api/v1/auth/login` with `{"username":"admin", "password":"admin123"}`.
2. **Project**: Create a Project (`POST /api/v1/projects`) with dimensions/Area.
3. **Estimate**: Create an Estimate (`POST /api/v1/estimates`) selecting Products and Dims/Count.
   - The engine will calculate BOM based on Recipes and Project variables.
4. **Export**: Use `/api/v1/estimates/{id}/export?format=pdf`.

## Project Structure
- `com.interior.estimator.modules`: Core business logic modules.
- `com.interior.estimator.expression`: Formula evaluator.
- `com.interior.estimator.tenant`: Multi-tenant context handling.
- `com.interior.estimator.security`: JWT and Auth filters.

## Formulas
Recipes support formulas like:
- `project.area * 0.5`
- `ceil(dims.height * dims.width / 144)`
- `count * 4`
- `packRound(project.area, 10)`

## License
Proprietary.
