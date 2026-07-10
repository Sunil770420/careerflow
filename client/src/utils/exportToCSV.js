const formatDate = (value) => {
  if (!value) return '';

  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium'
  }).format(new Date(value));
};

const escapeCSVValue = (value) => {
  if (value === null || value === undefined) return '';

  const stringValue = String(value).replaceAll('"', '""');

  if (
    stringValue.includes(',') ||
    stringValue.includes('"') ||
    stringValue.includes('\n')
  ) {
    return `"${stringValue}"`;
  }

  return stringValue;
};

export const downloadCSV = (filename, rows) => {
  if (!rows || rows.length === 0) {
    return false;
  }

  const headers = Object.keys(rows[0]);

  const csvContent = [
    headers.map(escapeCSVValue).join(','),
    ...rows.map((row) =>
      headers.map((header) => escapeCSVValue(row[header])).join(',')
    )
  ].join('\n');

  const blob = new Blob([csvContent], {
    type: 'text/csv;charset=utf-8;'
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);

  return true;
};

export const exportApplicationsToCSV = (applications) => {
  const rows = applications.map((app, index) => ({
    SNo: index + 1,
    Company: app.companyName || '',
    Role: app.role || '',
    Location: app.location || '',
    JobType: app.jobType || '',
    SalaryRange: app.salaryRange || '',
    Status: app.status || '',
    JobLink: app.jobLink || '',
    AppliedDate: formatDate(app.appliedDate),
    InterviewDate: formatDate(app.interviewDate),
    Notes: app.notes || '',
    CreatedAt: formatDate(app.createdAt)
  }));

  return downloadCSV('careerflow-applications.csv', rows);
};

export const exportInterviewsToCSV = (interviews) => {
  const rows = interviews.map((item, index) => ({
    SNo: index + 1,
    Company: item.application?.companyName || '',
    Role: item.application?.role || '',
    Round: item.roundName || '',
    Mode: item.mode || '',
    Rating: item.rating || '',
    InterviewDate: formatDate(item.interviewDate),
    NextRoundDate: formatDate(item.nextRoundDate),
    QuestionsAsked: item.questionsAsked || '',
    Feedback: item.feedback || '',
    CreatedAt: formatDate(item.createdAt)
  }));

  return downloadCSV('careerflow-interviews.csv', rows);
};

export const exportResumesToCSV = (resumes) => {
  const rows = resumes.map((item, index) => ({
    SNo: index + 1,
    VersionName: item.versionName || '',
    TargetRole: item.targetRole || '',
    ResumeLink: item.resumeLink || '',
    CoverLetterLink: item.coverLetterLink || '',
    LinkedCompany: item.application?.companyName || '',
    LinkedRole: item.application?.role || '',
    Notes: item.notes || '',
    CreatedAt: formatDate(item.createdAt)
  }));

  return downloadCSV('careerflow-resumes.csv', rows);
};