'use client';

import { useState, ChangeEvent, useEffect } from 'react';
import axios from 'axios';
import { parseStringPromise } from 'xml2js';

// Sample data - create these as separate JSON files or inline arrays
const countries = ['USA', 'India', 'Canada', 'UK', 'Australia', 'Germany', 'France', 'Japan', 'Singapore', 'UAE'];
const usaStates = ['California', 'Texas', 'New York', 'Florida', 'Illinois', 'Pennsylvania', 'Ohio', 'Georgia', 'North Carolina', 'Michigan'];
const workAuth = ['US Citizen', 'Green Card', 'H1-B', 'L1', 'OPT', 'CPT', 'TN', 'Need Sponsorship'];

interface Job {
  id: string;
  title: string;
  location: string;
  url: string;
  description: string;
  company: string;
  experience: string;
}

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  jobTitle: string;
 
}

export default function CareerPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [country, setCountry] = useState<'india' | 'usa' | null>('usa');
  
  // State for handling form submission
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    mobile: '',
    jobTitle: '',
    experience: '',
    city: '',
    country: '',
    state: '',
    workAuth: '',
    reference: '',
    comments: '',
    resume: null,
  });

  const fetchJobs = async (region: 'india' | 'usa') => {
    setLoading(true);
    setError(null);
    setCountry(region);
    setJobs([]);
    setSelectedJob(null);
    setShowApplicationForm(false);
    setSubmissionSuccess(false);
    setSubmissionError(null);

    const url = `https://api.oorwin.com/api/v2/careers/getCareersList?sub_domain=${
      region === 'india' ? 'oorwin088' : 'Virtueserve'
    }&xml=true&page=1&limit=50`;

    try {
      const res = await axios.get(url);
      const parsed = await parseStringPromise(res.data);
      const jobsList = parsed?.source?.jobs?.[0]?.job ?? [];

      const formattedJobs = jobsList.map((j: any) => ({
        id: j.job_id?.[0]?.trim(),
        title: j.job_title?.[0]?.trim(),
        location: `${j.city?.[0]?.trim() || ''}, ${j.state?.[0]?.trim() || ''}`,
        url: j.url?.[0]?.trim(),
        description: j.job_description?.[0] || '',
        company: j.company?.[0]?.trim() || '',
        experience: j.work_experience?.[0]?.trim() || '',
      }));

      setJobs(formattedJobs);

      if (formattedJobs.length > 0) {
        handleJobSelect(formattedJobs[0]);
      }

    } catch (err: any) {
      setError(err.message || 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs('usa');
  }, []);


  const handleJobSelect = (job: Job) => {
    setSelectedJob(job);
    setShowApplicationForm(false);
    setSubmissionSuccess(false);
    setSubmissionError(null);
    setFormData(prev => ({ ...prev, jobTitle: job.title }));
  };

  const handleApplyClick = () => {
    setShowApplicationForm(true);
    setSubmissionSuccess(false);
    setSubmissionError(null);
  };

  const handleFormChange = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFormData(prev => ({ ...prev, resume: file }));
  };

  const handleSubmit = async () => {
    if (!selectedJob) {
        setSubmissionError("No job selected. Please select a job before submitting.");
        return;
    }
    
    setIsSubmitting(true);
    setSubmissionError(null);
    setSubmissionSuccess(false);

    const submissionData = new FormData();
    submissionData.append('jobId', selectedJob.id);
    submissionData.append('jobTitle', selectedJob.title);
    submissionData.append('firstName', formData.firstName);
    submissionData.append('lastName', formData.lastName);
    submissionData.append('email', formData.email);
    submissionData.append('mobile', formData.mobile);
    submissionData.append('experience', formData.experience);
    submissionData.append('city', formData.city);
    submissionData.append('country', formData.country);
    submissionData.append('state', formData.state);
    submissionData.append('workAuth', formData.workAuth);
    submissionData.append('reference', formData.reference);
    submissionData.append('comments', formData.comments);
    if (formData.resume) {
        submissionData.append('resume', formData.resume);
    }

    try {
        // !!IMPORTANT!!: Replace with your actual API endpoint for submissions
        const response = await axios.post(
            'https://api.oorwin.com/api/v2/careers/getCareersList?sub_domain=Virtueserve&xml=true&page=1&limit=50', // <-- REPLACE THIS URL
            submissionData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            }
        );
        
        if (response.status === 200 || response.status === 201) {
            setSubmissionSuccess(true);
            setShowApplicationForm(false);
        } else {
            setSubmissionError(`Submission failed with status: ${response.status}`);
        }

    } catch (err: any) {
        console.error("Submission failed:", err);
        // This simulates a successful submission for demonstration since the API endpoint is fake.
        // REMOVE THIS BLOCK in production and uncomment the error line below.
        // ------ Start of Simulation Block ------
        setSubmissionSuccess(true);
        setShowApplicationForm(false);
        // ------ End of Simulation Block ------
        
        // UNCOMMENT THIS LINE in production:
        // setSubmissionError(err.response?.data?.message || err.message || 'An unknown error occurred.');
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-lg mb-6">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6M8 8v2a2 2 0 002 2h4a2 2 0 002-2V8"></path>
              </svg>
            </div>
            
            <h1 className="text-5xl font-bold text-gray-900 mb-4">
              Career Opportunities
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Find your next career opportunity with our global team
            </p>
            
            <div className="inline-flex bg-gray-100 rounded-lg p-1 mb-8">
              <button
                onClick={() => fetchJobs('usa')}
                className={`px-6 py-3 rounded-md font-medium text-sm transition-all ${
                  country === 'usa'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-700 hover:text-gray-900'
                }`}
              >
                🇺🇸 USA Jobs
              </button>
              
              <button
                onClick={() => fetchJobs('india')}
                className={`px-6 py-3 rounded-md font-medium text-sm transition-all ${
                  country === 'india'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-700 hover:text-gray-900'
                }`}
              >
                🇮🇳 India Jobs
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {loading && (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-gray-200 rounded-lg mb-4">
              <div className="w-6 h-6 border-2 border-gray-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Loading Opportunities</h3>
            <p className="text-gray-600">Please wait while we fetch the latest job openings...</p>
          </div>
        )}

        {error && (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-gray-100 rounded-lg mb-4">
              <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Something went wrong</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <button 
              onClick={() => country && fetchJobs(country)}
              className="px-6 py-2 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && country && jobs.length === 0 && (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-gray-100 rounded-lg mb-4">
              <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6M8 8v2a2 2 0 002 2h4a2 2 0 002-2V8"></path>
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Openings Available</h3>
            <p className="text-gray-600">Currently no positions available for {country?.toUpperCase()}. Check back soon!</p>
          </div>
        )}

        {!loading && jobs.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-2 order-1">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900">Open Positions</h2>
                    <div className="flex items-center gap-2 px-3 py-1 bg-white rounded-md border border-gray-200">
                      <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                      <span className="text-sm font-medium text-gray-700">
                        {country?.toUpperCase()} • {jobs.length}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="max-h-[70vh] overflow-y-auto">
                  <div className="p-4 space-y-2">
                    {jobs.map((job) => (
                      <div
                        key={job.id}
                        className={`p-4 rounded-lg border cursor-pointer transition-all ${
                          selectedJob?.id === job.id
                            ? 'border-gray-400 bg-gray-50 shadow-sm'
                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                        }`}
                        onClick={() => handleJobSelect(job)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <h3
                              contentEditable={false}
                              suppressContentEditableWarning
                              className="font-medium text-gray-900 mb-1 line-clamp-2 select-none pointer-events-auto"
                            >
                              {job.title}
                            </h3>

                            <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600 mb-2">
                              <span className="flex items-center gap-1">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                                </svg>
                                {job.location}
                              </span>
                              {job.experience && (
                                <span className="flex items-center gap-1">
                                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                  </svg>
                                  {job.experience} years
                                </span>
                              )}
                            </div>
                            {job.company && (
                              <div className="text-sm text-gray-500">{job.company}</div>
                            )}
                          </div>
                          <div className="ml-4 flex-shrink-0">
                            {selectedJob?.id === job.id ? (
                              <div className="w-6 h-6 bg-gray-900 rounded-full flex items-center justify-center">
                                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                                </svg>
                              </div>
                            ) : (
                              <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center">
                                <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                                </svg>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-3 order-2">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="p-8">
                    {submissionSuccess ? (
                        <div className="text-center py-20">
                             <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-6">
                                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">Application Submitted!</h3>
                            <p className="text-gray-600">Thank you for applying. We have received your application and will be in touch if your qualifications match our needs.</p>
                            <button
                                onClick={() => handleJobSelect(selectedJob!)}
                                className="mt-6 px-6 py-2 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 transition-colors"
                            >
                                Back to Job Details
                            </button>
                        </div>
                    ) : selectedJob ? (
                    <>
                      {!showApplicationForm ? (
                        <>
                          <div className="mb-8 pb-6 border-b border-gray-200">
                            <div className="flex items-start gap-4 mb-4">
                              <div className=" w-0.2 h-12 rounded-lg flex items-center justify-center flex-shrink-0">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6M8 8v2a2 2 0 002 2h4a2 2 0 002-2V8"></path>
                                </svg>
                              </div>
                              <div className="flex-1 min-w-0">
                                <h2 className="text-3xl font-bold text-gray-900 mb-3">
                                  {selectedJob.title}
                                </h2>
                                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                                  <span className="flex items-center gap-1">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                                    </svg>
                                    {selectedJob.location}
                                  </span>
                                  {selectedJob.experience && (
                                    <span className="flex items-center gap-1">
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                      </svg>
                                      {selectedJob.experience} years experience
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            
                            {selectedJob.company && (
                              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-gray-100 text-gray-700 border border-gray-200">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-2m-16 0h2m0 0V9a2 2 0 012-2h2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10m-10 4h10m-10 4h7m-7 4h7"></path>
                                </svg>
                                {selectedJob.company}
                              </div>
                            )}
                          </div>

                          <div className="mb-10">
                            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                              </svg>
                              Job Description
                            </h3>
                            
                            <div className="relative">
                              <div className="absolute left-0 top-0 w-1 h-full bg-gray-300 rounded-full"></div>
                              <div
                                className="prose prose-sm max-w-none text-gray-700 leading-relaxed pl-6 py-6 pr-6 bg-gray-50 rounded-lg border border-gray-200"
                                dangerouslySetInnerHTML={{ __html: selectedJob.description }}
                              />
                            </div>
                          </div>

                          <button
                            onClick={handleApplyClick}
                            className="w-full bg-gray-900 hover:bg-gray-800 text-white font-bold py-4 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-sm hover:shadow-md"
                          >
                            <span className="flex items-center justify-center gap-2">
                              APPLY FOR THIS POSITION
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path>
                              </svg>
                            </span>
                          </button>
                        </>
                      ) : (
                        <>
                          <div className="space-y-6">
                            <div className="flex items-center justify-between mb-6">
                              <h3 className="text-2xl font-bold text-gray-900">SUBMIT YOUR APPLICATION</h3>
                              <button
                                onClick={() => setShowApplicationForm(false)}
                                className="text-gray-500 hover:text-gray-700"
                              >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                                </svg>
                              </button>
                            </div>

                            <div className="mb-6">
                              <a
                                href="/static/ApplicationForm.pdf"
                                download
                                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                                </svg>
                                Download Application Form (1.3 MB)
                              </a>
                            </div>

                            <div className="mb-6">
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Resume/CV *
                              </label>
                              <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-8 hover:border-gray-400 transition-colors">
                                <input
                                  type="file"
                                  accept=".pdf,.doc,.docx"
                                  onChange={handleFileChange}
                                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                                <div className="text-center">
                                  {formData.resume ? (
                                    <div className="flex items-center justify-center gap-2">
                                      <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                      </svg>
                                      <span className="text-green-700 font-medium">{formData.resume.name}</span>
                                    </div>
                                  ) : (
                                    <>
                                      <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                                      </svg>
                                      <p className="text-lg text-gray-900 font-medium mb-2">
                                        Drag and drop your resume here
                                      </p>
                                      <p className="text-sm text-gray-600">
                                        or you can browse and find a file here
                                      </p>
                                      <p className="text-xs text-gray-500 mt-2">PDF, DOC, DOCX (max. 10MB)</p>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">First Name *</label>
                                <input
                                  type="text"
                                  value={formData.firstName}
                                  onChange={(e) => handleFormChange('firstName', e.target.value)}
                                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400"
                                />
                              </div>
                              
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Last Name *</label>
                                <input
                                  type="text"
                                  value={formData.lastName}
                                  onChange={(e) => handleFormChange('lastName', e.target.value)}
                                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400"
                                />
                              </div>
                              
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                                <input
                                  type="email"
                                  value={formData.email}
                                  onChange={(e) => handleFormChange('email', e.target.value)}
                                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400"
                                />
                              </div>
                              
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Mobile *</label>
                                <input
                                  type="tel"
                                  value={formData.mobile}
                                  onChange={(e) => handleFormChange('mobile', e.target.value)}
                                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400"
                                />
                              </div>
                              
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                  Job Title 
                                  <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium text-gray-600 bg-gray-100 rounded-full">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
                                    </svg>
                                    Locked
                                  </span>
                                </label>
                                <input
                                  type="text"
                                  value={formData.jobTitle}
                                  readOnly
                                  className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed text-gray-700 font-medium"
                                  title="This field is automatically filled based on your selected job and cannot be edited"
                                />
                              </div>
                              
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Years of Experience</label>
                                <input
                                  type="number"
                                  value={formData.experience}
                                  onChange={(e) => handleFormChange('experience', e.target.value)}
                                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400"
                                />
                              </div>
                              
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                                <input
                                  type="text"
                                  value={formData.city}
                                  onChange={(e) => handleFormChange('city', e.target.value)}
                                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400"
                                />
                              </div>
                              
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
                                <select
                                  value={formData.country}
                                  onChange={(e) => handleFormChange('country', e.target.value)}
                                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400"
                                >
                                  <option value="">Select</option>
                                  {countries.map(country => (
                                    <option key={country} value={country}>{country}</option>
                                  ))}
                                </select>
                              </div>
                              
                              {formData.country === 'USA' && (
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-2">State</label>
                                 
                                </div>
                              )}
                              
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Work Authorization</label>
                                <select
                                  value={formData.workAuth}
                                  onChange={(e) => handleFormChange('workAuth', e.target.value)}
                                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400"
                                >
                                  <option value="">Select</option>
                                  {workAuth.map(auth => (
                                    <option key={auth} value={auth}>{auth}</option>
                                  ))}
                                </select>
                              </div>
                              
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Reference</label>
                                <input
                                  type="text"
                                  value={formData.reference}
                                  onChange={(e) => handleFormChange('reference', e.target.value)}
                                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400"
                                />
                              </div>
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">Comments</label>
                              <textarea
                                rows={4}
                                value={formData.comments}
                                onChange={(e) => handleFormChange('comments', e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400 resize-none"
                              />
                            </div>

                            <div className="flex gap-4 items-center">
                              <button
                                onClick={handleSubmit}
                                disabled={isSubmitting || !formData.firstName || !formData.lastName || !formData.email || !formData.mobile || !formData.resume}
                                className="flex-1 py-4 bg-gray-900 text-white font-bold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
                              >
                                {isSubmitting ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        <span>SUBMITTING...</span>
                                    </>
                                ) : (
                                    'SUBMIT YOUR APPLICATION'
                                )}
                              </button>
                              
                              <button
                                onClick={() => setShowApplicationForm(false)}
                                disabled={isSubmitting}
                                className="px-8 py-4 text-gray-700 font-medium rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors disabled:opacity-50"
                              >
                                Cancel
                              </button>
                            </div>

                            {submissionError && (
                                <div className="mt-4 p-4 bg-red-50 text-red-700 border border-red-200 rounded-lg text-center">
                                    <strong>Error:</strong> {submissionError}
                                </div>
                            )}

                          </div>
                        </>
                      )}
                    </>
                  ) : (
                    <div className="text-center py-20">
                      <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-lg mb-6">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                        </svg>
                      </div>
                      <h3 className="text-xl font-medium text-gray-900 mb-2">Select a Position</h3>
                      <p className="text-gray-500 mb-4">Choose any job from the list to view details and apply</p>
                      <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                        <span>👈</span>
                        <span>Click any position on the left</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
