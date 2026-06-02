# Cloud Document Portal

Cloud Document Portal is a Node.js training application for authenticated document uploads to Amazon S3. It uses Express.js, EJS templates, AWS SDK v3, Multer and Bootstrap 5.

The application is designed for AWS In-Course Labs in a Udemy ISTQB Foundation course. It gives learners a small realistic cloud application for test case design, test execution, defect reporting and risk-based testing.

## Features

- Session-based login with hardcoded training users
- Dashboard with user identity and navigation
- File upload to Amazon S3
- Server-side validation for file type and file size
- S3-backed file list with file name, upload date and size
- Authenticated file downloads from S3
- Requirements page with business requirements and acceptance criteria
- Architecture page with EC2, S3 and IAM role context
- Testing scenarios page for lab exercises
- Intentional `BUG_MODE` defects for software testing training

## ISTQB Lab Support

Lab 1: Test Case Design

- Learners analyze business requirements and acceptance criteria on `/requirements`.
- Requirements include valid and invalid equivalence classes.
- File size criteria include boundary values around 0 bytes and 5 MB.

Lab 2: Test Execution and Defect Reporting

- Learners execute upload, list and download tests in normal mode and `BUG_MODE=true`.
- Seeded defects create observable expected-versus-actual differences.
- `/testing` includes sample defect reporting data and scenarios.

Lab 3: Risk-Based Testing

- `/architecture` explains the AWS architecture: User -> EC2 Application -> Amazon S3 -> IAM Role.
- Potential product, security and operational risks are listed with suggested testing approaches.
- Learners can prioritize validation, S3 integration, IAM and authorization tests.

## Business Requirements

BR-1: Only PDF, PNG and JPG/JPEG files are allowed.

BR-2: Maximum file size is 5 MB.

BR-3: User must be logged in before uploading files.

BR-4: Uploaded files must appear on the file list page.

BR-5: Users must be able to download uploaded files.

BR-6: Upload failures must show an error message and must not be reported as successful.

Acceptance criteria are available in the application on `/requirements`.

## Training Users

| Email | Password | Role |
| --- | --- | --- |
| `tester@example.com` | `Test123!` | Tester |
| `manager@example.com` | `Manager123!` | Manager |

## Intentional Defects

Set `BUG_MODE=true` to activate training defects:

1. TXT files are allowed even though BR-1 forbids them.
2. Files larger than 5 MB are allowed even though BR-2 forbids them.
3. The upload page displays `Upload successful` even when S3 upload fails.
4. File size is displayed incorrectly on My files.
5. Cross-user object keys can be downloaded if the key is known.
6. Empty files are accepted.

Set `BUG_MODE=false` for normal requirement-compliant behavior.
Restart the application after changing `BUG_MODE`.

## Project Structure

```text
cloud-document-portal/
├── app.js
├── package.json
├── .env.example
├── README.md
├── middleware/
│   ├── auth.js
│   └── uploadValidation.js
├── public/
│   └── css/
│       └── styles.css
├── routes/
│   ├── auth.js
│   ├── dashboard.js
│   ├── files.js
│   ├── training.js
│   └── upload.js
├── services/
│   ├── authService.js
│   ├── s3Service.js
│   └── trainingContent.js
└── views/
    ├── auth/
    │   └── login.ejs
    ├── partials/
    │   ├── footer.ejs
    │   ├── head.ejs
    │   └── nav.ejs
    ├── dashboard.ejs
    ├── error.ejs
    ├── files.ejs
    ├── architecture.ejs
    ├── requirements.ejs
    ├── testing.ejs
    └── upload.ejs
```

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create an environment file:

```bash
cp .env.example .env
```

3. Configure `.env`:

```env
AWS_REGION=us-east-1
S3_BUCKET_NAME=your-s3-bucket-name
PORT=3000
SESSION_SECRET=replace-with-a-long-random-secret
BUG_MODE=false
```

4. Start the application:

```bash
npm start
```

5. Open `http://localhost:3000`.

## Application Pages

| Page | Purpose |
| --- | --- |
| `/dashboard` | Main learner navigation and current user context |
| `/upload` | Upload execution target |
| `/files` | File list and download execution target |
| `/requirements` | Lab 1 requirements, acceptance criteria and test design notes |
| `/architecture` | Lab 3 AWS architecture and potential risks |
| `/testing` | Sample scenarios, seeded defects and risk analysis prompts |

## AWS S3 Setup

Create an S3 bucket in the region configured by `AWS_REGION`. The application stores each user's files under this key prefix:

```text
uploads/<encoded-user-email>/
```

The EC2 instance role or local AWS credentials must allow:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::YOUR_BUCKET_NAME",
        "arn:aws:s3:::YOUR_BUCKET_NAME/*"
      ]
    }
  ]
}
```

For tighter production permissions, scope `s3:ListBucket` with a prefix condition and restrict object permissions to the `uploads/*` path.

## Amazon EC2 Deployment

1. Launch an Amazon Linux 2023 or Ubuntu EC2 instance.
2. Attach an IAM role with the S3 permissions listed above.
3. Install Node.js 18 or newer.
4. Copy or clone this application to the instance.
5. Create `.env` from `.env.example` and set `AWS_REGION`, `S3_BUCKET_NAME`, `PORT`, `SESSION_SECRET` and `BUG_MODE`.
6. Install dependencies with `npm ci` if `package-lock.json` exists, otherwise `npm install`.
7. Start the app with `npm start`, or run it with a process manager such as PM2:

```bash
npm install -g pm2
pm2 start app.js --name cloud-document-portal
pm2 save
```

8. Configure the EC2 security group to allow inbound HTTP traffic on port 80 or the configured application port.
9. For production, place Nginx or an Application Load Balancer in front of the Node.js process and terminate TLS with an ACM certificate.

Example Nginx reverse proxy:

```nginx
server {
    listen 80;
    server_name your-domain.example.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## Notes for Test Training

Suggested scenarios:

- Try uploading `.pdf`, `.png`, `.jpg` and `.txt` files with `BUG_MODE=false`.
- Repeat the same tests with `BUG_MODE=true`.
- Try a file of 0 bytes, 1 byte, exactly 5 MB and larger than 5 MB in both modes.
- Break AWS credentials or bucket configuration and compare the upload result with `BUG_MODE=false` and `BUG_MODE=true`.
- Verify that unauthenticated users are redirected to `/login` before reaching `/upload` or `/files`.
- Use both training accounts to evaluate file isolation and cross-user download authorization.
- Compare displayed file size with the actual S3 object size.

## Defect Report Template

Learners can use this structure during Lab 2:

```text
Defect ID:
Related requirement:
Title:
Preconditions:
Steps to reproduce:
Expected result:
Actual result:
Evidence:
Severity:
Priority:
Environment:
```

## Risk-Based Testing Prompts

- Which tests should run first if the lab environment is available for only one hour?
- Which risk is more severe: accepting TXT files or allowing cross-user downloads?
- What S3 and IAM misconfigurations could expose learner-uploaded files?
- Which tests should be repeated after changing the IAM role policy?
- What is the impact of reporting upload success when S3 failed?
