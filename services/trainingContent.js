const businessRequirements = [
  {
    id: 'BR-1',
    title: 'Allowed file types',
    statement: 'Only PDF, PNG and JPG/JPEG files are allowed.',
    acceptanceCriteria: [
      'PDF files with .pdf extension and application/pdf MIME type are accepted.',
      'PNG files with .png extension and image/png MIME type are accepted.',
      'JPG/JPEG files with .jpg or .jpeg extension and image/jpeg MIME type are accepted.',
      'TXT, DOCX, ZIP, EXE and other unsupported file types are rejected with a validation message.'
    ],
    testDesignNotes: 'Use equivalence partitioning for valid file types and invalid file types.'
  },
  {
    id: 'BR-2',
    title: 'Maximum file size',
    statement: 'Maximum file size is 5 MB.',
    acceptanceCriteria: [
      'Files from 1 byte through 5,242,880 bytes are accepted when the file type is valid.',
      'Files larger than 5,242,880 bytes are rejected with a validation message.',
      'Empty files are rejected because they do not contain useful document content.'
    ],
    testDesignNotes: 'Use boundary value analysis around 0 bytes, 1 byte, 5 MB and 5 MB plus 1 byte.'
  },
  {
    id: 'BR-3',
    title: 'Authenticated upload',
    statement: 'User must be logged in before uploading files.',
    acceptanceCriteria: [
      'Unauthenticated users who request the upload page are redirected to login.',
      'Authenticated users can access the upload page.',
      'The uploaded object is stored under a user-specific S3 prefix.'
    ],
    testDesignNotes: 'Use equivalence partitioning for authenticated and unauthenticated user sessions.'
  },
  {
    id: 'BR-4',
    title: 'File list visibility',
    statement: 'Uploaded files must appear on the file list page.',
    acceptanceCriteria: [
      'After successful upload, the file appears on My files.',
      'The list shows file name, upload date and file size.',
      'The most recently uploaded files are displayed first.',
      'Each user sees only files stored under that user account.'
    ],
    testDesignNotes: 'Compare expected S3 object metadata with what is displayed in the UI.'
  },
  {
    id: 'BR-5',
    title: 'Download uploaded files',
    statement: 'Users must be able to download uploaded files.',
    acceptanceCriteria: [
      'Each listed file has a Download button.',
      'Download returns the same file content that was uploaded.',
      'Users cannot download another user\'s file by changing the object key in the URL.'
    ],
    testDesignNotes: 'Include positive download tests and negative authorization tests.'
  },
  {
    id: 'BR-6',
    title: 'Upload failure feedback',
    statement: 'Upload failures must show an error message and must not be reported as successful.',
    acceptanceCriteria: [
      'S3 upload failure shows an upload error message.',
      'Failed uploads do not appear on My files.',
      'The success message is displayed only after S3 confirms object creation.'
    ],
    testDesignNotes: 'Use error guessing by misconfiguring the S3 bucket or credentials in a controlled lab.'
  }
];

const intentionalDefects = [
  {
    id: 'D-1',
    requirement: 'BR-1',
    summary: 'TXT files are accepted when BUG_MODE=true.',
    expected: 'TXT files are rejected.',
    actual: 'TXT files pass validation and are sent to S3.'
  },
  {
    id: 'D-2',
    requirement: 'BR-2',
    summary: 'Files larger than 5 MB are accepted when BUG_MODE=true.',
    expected: 'Files larger than 5 MB are rejected.',
    actual: 'The upload size limit is disabled.'
  },
  {
    id: 'D-3',
    requirement: 'BR-6',
    summary: 'Upload success is displayed even when S3 upload fails.',
    expected: 'The user sees an upload failure message.',
    actual: 'The page displays "Upload successful."'
  },
  {
    id: 'D-4',
    requirement: 'BR-4',
    summary: 'File size is displayed incorrectly on My files.',
    expected: 'File size is displayed in KB using the real S3 object size.',
    actual: 'Raw bytes are displayed with a KB label.'
  },
  {
    id: 'D-5',
    requirement: 'BR-5',
    summary: 'Cross-user object keys can be downloaded if the key is known.',
    expected: 'Users can download only files stored under their own S3 prefix.',
    actual: 'Authorization prefix validation is skipped.'
  },
  {
    id: 'D-6',
    requirement: 'BR-2',
    summary: 'Empty files are accepted.',
    expected: 'Empty files are rejected.',
    actual: 'A zero-byte file can proceed to S3 upload.'
  }
];

const sampleTestingScenarios = [
  {
    lab: 'Lab 1',
    title: 'Equivalence partitioning for file type',
    focus: 'Classify PDF, PNG, JPG/JPEG as valid partitions and TXT, DOCX, ZIP and EXE as invalid partitions.'
  },
  {
    lab: 'Lab 1',
    title: 'Boundary value analysis for file size',
    focus: 'Design tests for 0 bytes, 1 byte, 5,242,879 bytes, 5,242,880 bytes and 5,242,881 bytes.'
  },
  {
    lab: 'Lab 2',
    title: 'Upload execution and defect evidence',
    focus: 'Execute test cases in normal mode and BUG_MODE, then record expected result, actual result, evidence and severity.'
  },
  {
    lab: 'Lab 2',
    title: 'S3 failure feedback',
    focus: 'Use an invalid bucket name or missing permissions to observe how upload failure is reported.'
  },
  {
    lab: 'Lab 3',
    title: 'Authorization and data isolation risk',
    focus: 'Analyze the impact of one user being able to access another user\'s S3 object key.'
  },
  {
    lab: 'Lab 3',
    title: 'Cloud configuration risk',
    focus: 'Review risks from over-permissive IAM, public S3 access, missing TLS and weak session secrets.'
  }
];

const architectureComponents = [
  {
    name: 'User',
    description: 'Learner or instructor signs in through the browser and performs upload, list and download actions.'
  },
  {
    name: 'EC2 Application',
    description: 'Node.js Express application hosted on Amazon EC2. It validates files, manages sessions and calls AWS SDK v3.'
  },
  {
    name: 'Amazon S3',
    description: 'Object storage for uploaded documents. Files are stored under user-specific prefixes.'
  },
  {
    name: 'IAM Role',
    description: 'Identity attached to EC2 that grants the application permission to put, list and get S3 objects.'
  }
];

const potentialRisks = [
  {
    area: 'Product',
    risk: 'Invalid file types or oversized files are accepted.',
    priority: 'High',
    testApproach: 'Boundary and equivalence tests for upload validation.'
  },
  {
    area: 'Product',
    risk: 'Successful uploads do not appear on My files.',
    priority: 'High',
    testApproach: 'End-to-end upload and list verification against S3.'
  },
  {
    area: 'Security',
    risk: 'Users download another user\'s file by modifying the S3 object key.',
    priority: 'High',
    testApproach: 'Negative authorization tests using two training accounts.'
  },
  {
    area: 'Security',
    risk: 'IAM role grants broader S3 permissions than the application needs.',
    priority: 'Medium',
    testApproach: 'Review IAM policy scope, bucket ARN and object prefix restrictions.'
  },
  {
    area: 'Operations',
    risk: 'S3 region, bucket name or credentials are misconfigured.',
    priority: 'Medium',
    testApproach: 'Configuration checks and controlled failure testing.'
  },
  {
    area: 'Security',
    risk: 'Application is served without TLS or with a weak session secret.',
    priority: 'Medium',
    testApproach: 'Deployment checklist review and session cookie inspection.'
  }
];

const riskAnalysisScenarios = [
  'Prioritize tests when only one hour is available before a lab demo.',
  'Decide which tests must run after changing S3 bucket permissions.',
  'Assess the business impact of a false upload success message.',
  'Identify the most important security tests for a public EC2 deployment.',
  'Compare validation defects with authorization defects and justify severity.'
];

module.exports = {
  architectureComponents,
  businessRequirements,
  intentionalDefects,
  potentialRisks,
  riskAnalysisScenarios,
  sampleTestingScenarios
};
