export interface MockDocument {
  name: string;
  documentType: 'hr_policy' | 'onboarding' | 'compliance' | 'faq';
  content: string;
}

export const mockDocuments: MockDocument[] = [
  {
    name: 'HR Policy Handbook 2024',
    documentType: 'hr_policy',
    content: `# HR Policy Handbook 2024

## Time Off and Leave Policies

### Paid Time Off (PTO)
All full-time employees are entitled to 20 days of paid time off per calendar year. PTO accrues at a rate of 1.67 days per month. Employees must submit PTO requests at least 2 weeks in advance through the HR portal for manager approval. Unused PTO up to 5 days can be carried over to the next calendar year. Any PTO exceeding 5 days will be forfeited at year-end.

### Sick Leave
Employees receive 10 days of sick leave annually, separate from PTO. Sick leave does not accrue and resets each calendar year. For absences longer than 3 consecutive days, employees must provide a doctor's note. Unused sick leave cannot be carried over or paid out.

### Parental Leave
New parents are entitled to 16 weeks of fully paid parental leave. This applies to birth parents, adoptive parents, and non-birth parents. Leave must be taken within the first 12 months of the child's birth or adoption. Employees must notify HR at least 4 weeks before the anticipated leave start date.

### Bereavement Leave
Employees are granted 5 days of paid bereavement leave for the loss of an immediate family member (spouse, parent, child, sibling). For extended family members, 3 days of paid leave is provided. Additional time may be taken as PTO or unpaid leave.

## Benefits and Compensation

### Health Insurance
The company provides comprehensive health insurance coverage including medical, dental, and vision. The company covers 80% of the premium cost for employee coverage and 60% for dependents. Open enrollment occurs annually in November with coverage effective January 1st. New employees can enroll within 30 days of their start date.

### Retirement Plan
The company offers a 401(k) retirement plan with employer matching. The company matches 100% of employee contributions up to 4% of salary and 50% of contributions between 4-6% of salary. Employees are eligible to enroll immediately upon hire, and employer contributions vest over 4 years (25% per year).

### Stock Options
Eligible employees receive stock option grants as part of their compensation package. Options vest over 4 years with a 1-year cliff (25% after first year, then monthly thereafter). The exercise price is set at fair market value on the grant date. Employees have 90 days to exercise vested options after leaving the company.

### Professional Development Budget
Each employee receives an annual professional development budget of $2,000. This can be used for conferences, courses, certifications, or professional memberships. Budget requests must be pre-approved by managers and submitted through the learning management system.

## Workplace Conduct

### Code of Conduct
All employees must maintain professional conduct and treat colleagues with respect. Discrimination, harassment, or bullying of any kind will not be tolerated. Any violations should be reported to HR immediately. The company maintains a zero-tolerance policy for workplace harassment.

### Confidentiality and Data Security
Employees must protect company confidential information and customer data. Do not share login credentials or access sensitive data outside of job responsibilities. All company devices must use encryption and strong passwords. Report any suspected security incidents to IT security within 24 hours.

### Remote Work Policy
Employees may work remotely up to 3 days per week with manager approval. Remote workers must maintain regular working hours and remain available during core business hours (10am-4pm local time). Home office equipment stipends of up to $500 are available for eligible remote workers.

## Performance and Development

### Performance Reviews
Formal performance reviews are conducted twice annually in January and July. Managers provide continuous feedback throughout the year. Performance ratings directly impact merit increases and bonus eligibility. Employees receiving ratings below "Meets Expectations" will be placed on performance improvement plans.

### Promotion and Career Growth
Promotion opportunities are posted internally before external hiring. Employees must be in their current role for at least 12 months before being eligible for promotion. Career development conversations should occur quarterly between employees and managers.`,
  },
  {
    name: 'Employee Onboarding Guide',
    documentType: 'onboarding',
    content: `# Employee Onboarding Guide

## Welcome to the Team!

Congratulations on joining our company! This guide will help you navigate your first weeks and set you up for success. Your onboarding experience is designed to help you understand our culture, meet your team, and get the tools and knowledge you need to excel in your role.

## Before Your First Day

### Pre-boarding Checklist
You should have received several emails before your start date:
- IT equipment shipment confirmation (laptop, accessories)
- Access credentials for email and core systems
- New hire paperwork links (I-9, tax forms, direct deposit)
- Benefits enrollment information
- Your manager's contact information and first-day schedule

Please complete all paperwork at least 2 days before your start date. If you haven't received these communications, contact hr@company.com immediately.

## First Day

### Arrival and Setup
Your first day will begin at 9:00 AM. If working remotely, your manager will send you a video call link. You'll receive:
- Welcome email with your official company email address
- Calendar invites for orientation sessions
- Access to Slack, our primary communication platform
- Credentials for JIRA, Confluence, and other tools

### Orientation Schedule
Your first day includes:
- 9:00 AM: Welcome meeting with your manager
- 10:00 AM: IT setup session and equipment overview
- 11:00 AM: HR benefits orientation
- 12:00 PM: Team lunch (virtual or in-person)
- 1:30 PM: Company culture and values presentation
- 3:00 PM: Department overview with your team
- 4:00 PM: First-day wrap-up and Q&A

## First Week

### Key Activities
During your first week, you will:
- Complete all compliance training modules in the learning management system
- Attend "Meet the Company" sessions with different departments
- Have coffee chats with 3-4 team members
- Review your role responsibilities and 30-60-90 day goals with your manager
- Set up your development environment (for technical roles)
- Begin shadowing team members on current projects

### Important Systems to Learn
Familiarize yourself with these key systems:
- **Slack**: Team communication and announcements (join #general, #random, and your team channels)
- **JIRA**: Project and task management
- **Confluence**: Company wiki and documentation
- **BambooHR**: HR portal for PTO requests, benefits, and personal info
- **Expensify**: Expense reporting and reimbursements
- **1Password**: Secure credential storage (IT will provision access)

## First Month

### 30-Day Goals
By the end of your first month, you should:
- Complete all required training and compliance courses (security awareness, code of conduct, anti-harassment)
- Understand your team's projects and current priorities
- Begin contributing to assigned tasks or projects
- Establish regular 1-on-1 meetings with your manager (typically weekly or bi-weekly)
- Build relationships with cross-functional partners
- Understand how success is measured in your role

### Getting Help
Don't hesitate to ask questions! Here are your key resources:
- **Your Manager**: Primary point of contact for role-specific questions
- **Onboarding Buddy**: Assigned peer for general questions and culture insights
- **HR Team**: Benefits, policies, or workplace issues (hr@company.com)
- **IT Support**: Technical issues or access requests (support@company.com)
- **Slack #new-hires**: Connect with other new employees

## Office and Facilities

### Office Location and Hours
Our main office is located at 123 Innovation Drive, San Francisco, CA 94105. Office hours are 8:00 AM to 6:00 PM Monday through Friday. Badge access is required for entry. Your badge also provides access to nearby parking garage (Level 2-5).

### Office Amenities
Available at the office:
- Free coffee, tea, and snacks in kitchen areas (floors 2 and 4)
- Catered lunch provided Tuesday through Thursday
- Gym facility on the ground floor (access included with employment)
- Quiet rooms for focused work or private calls (reserve via room booking system)
- Wellness room on floor 3
- Bike storage and showers in the basement

### Workplace Etiquette
- Keep shared spaces clean and organized
- Use headphones when listening to audio at your desk
- Book conference rooms for meetings and release if you won't use them
- Be mindful of noise levels in open workspace areas
- Respect "do not disturb" status on Slack

## Company Culture

### Our Values
- **Customer First**: We prioritize customer needs and experiences
- **Innovation**: We embrace new ideas and continuous improvement
- **Collaboration**: We achieve more together than individually
- **Integrity**: We act ethically and transparently
- **Growth Mindset**: We learn from failures and seek feedback

### Team Events and Social Activities
We believe in building strong team connections:
- Monthly all-hands meetings (first Thursday of each month)
- Quarterly team offsites and activities
- Weekly team lunches or virtual social hours
- Annual company retreat
- Employee resource groups and affinity networks

## Next Steps

### Your First 90 Days
Your manager will work with you to establish clear 30-60-90 day goals. These goals help you understand expectations and provide a framework for early success. You'll have formal check-ins at 30, 60, and 90 days to discuss progress and address any concerns.

### Questions?
If you have any questions not covered in this guide, please don't hesitate to reach out to your manager or HR. We want your onboarding experience to be smooth and welcoming!

Welcome aboard!`,
  },
  {
    name: 'Compliance and Security Guidelines',
    documentType: 'compliance',
    content: `# Compliance and Security Guidelines

## Data Protection and Privacy

### Data Classification
All company and customer data must be classified according to sensitivity:

**Public**: Information approved for public disclosure (marketing materials, press releases, public documentation)

**Internal**: Information for internal use only (internal memos, org charts, non-sensitive business data). Should not be shared outside the company without approval.

**Confidential**: Sensitive business information (financial data, strategic plans, proprietary technology, customer lists). Requires authorization to access and must be encrypted when stored or transmitted.

**Restricted**: Highly sensitive data (customer PII, payment information, health records, trade secrets). Requires explicit authorization, must be encrypted at rest and in transit, and access is logged and audited.

### Personal Data Handling (GDPR/CCPA Compliance)
When handling personal data of customers or employees:
- Only collect data necessary for legitimate business purposes
- Obtain explicit consent before collecting sensitive personal information
- Implement technical and organizational measures to protect personal data
- Respond to data subject requests (access, deletion, portability) within 30 days
- Report data breaches to DPO within 24 hours of discovery
- Conduct Data Protection Impact Assessments for new systems processing personal data

### Data Retention and Disposal
Follow approved retention schedules:
- Customer transaction records: 7 years
- Employee records: 7 years after separation
- Tax and financial records: 7 years
- Marketing communications: 2 years after last interaction
- Security logs: 1 year

When deleting data, use secure deletion methods. For physical documents containing confidential data, use cross-cut shredders. For electronic data, use approved data wiping tools.

## Information Security

### Access Control
Access to systems and data must follow the principle of least privilege:
- Users should only have access needed for their job functions
- Privileged access (admin rights) requires separate approval and justification
- Review access permissions quarterly with managers
- Immediately revoke access when employees change roles or leave
- Use role-based access control (RBAC) where possible

### Password Requirements
All systems must enforce strong password policies:
- Minimum 12 characters with complexity requirements (uppercase, lowercase, numbers, special characters)
- Cannot reuse last 5 passwords
- Must change passwords every 90 days
- Use multi-factor authentication (MFA) for all systems containing confidential or restricted data
- Never share passwords or store them in plain text
- Use company-approved password manager (1Password) for credential storage

### Device Security
Company and personal devices used for work must meet security standards:
- Enable full-disk encryption (FileVault for Mac, BitLocker for Windows)
- Install company endpoint protection software
- Enable automatic security updates
- Use screen lock with timeout no longer than 10 minutes
- Do not leave devices unattended in public places
- Report lost or stolen devices to IT security immediately

### Email and Phishing Protection
Email is a common attack vector. Stay vigilant:
- Be suspicious of unexpected emails requesting sensitive information or urgent action
- Verify sender identity before opening attachments or clicking links
- Hover over links to see actual destination before clicking
- Look for signs of phishing: spelling errors, generic greetings, urgent language, suspicious sender addresses
- Report suspected phishing emails to security@company.com
- Never send confidential data via unencrypted email

### Software and Application Security
Development and operations teams must follow secure development practices:
- Conduct security code reviews for all production code
- Scan dependencies for known vulnerabilities
- Use parameterized queries to prevent SQL injection
- Validate and sanitize all user inputs
- Implement proper authentication and authorization
- Store secrets in secure vaults, never in source code
- Conduct penetration testing annually for customer-facing applications

## Regulatory Compliance

### SOC 2 Type II Compliance
As a SOC 2 certified company, we maintain controls for security, availability, processing integrity, confidentiality, and privacy:
- Follow documented policies and procedures
- Complete required security awareness training annually
- Participate in access reviews when requested
- Report security incidents or control deficiencies
- Cooperate with internal and external audits

### PCI DSS (Payment Card Industry Data Security Standard)
If you handle payment card data:
- Never store sensitive authentication data (CVV, PIN)
- Encrypt cardholder data during transmission
- Use strong cryptography and security protocols
- Restrict physical access to cardholder data
- Maintain vulnerability management program
- Complete PCI awareness training annually

### HIPAA (Health Insurance Portability and Accountability Act)
If you access protected health information (PHI):
- Access PHI only for legitimate work purposes
- Do not share PHI with unauthorized individuals
- Ensure PHI is encrypted when stored or transmitted
- Lock screens when leaving workstations
- Complete HIPAA training annually
- Report any unauthorized PHI access or disclosure immediately

## Incident Response

### Security Incident Reporting
A security incident is any event that compromises confidentiality, integrity, or availability of data or systems. Examples include:
- Suspected malware infection
- Unauthorized access to systems or data
- Lost or stolen devices containing company data
- Phishing email that you clicked or responded to
- Data breach or unauthorized data disclosure
- Suspicious system behavior or performance

**Report all suspected security incidents immediately** to security@company.com or call the security hotline at ext. 7777.

### Incident Response Process
When you report an incident:
1. Security team assesses severity and impact within 1 hour
2. Incident response team is activated for high-severity incidents
3. Containment actions are taken to prevent further damage
4. Investigation determines root cause and scope
5. Remediation steps are implemented
6. Lessons learned and process improvements are documented
7. Required breach notifications are made if personal data is compromised

Do not attempt to investigate or remediate security incidents yourself unless instructed by the security team.

## Third-Party Risk Management

### Vendor Security Requirements
Before sharing data with third-party vendors:
- Ensure vendor has completed security assessment
- Execute appropriate data protection agreements (DPAs)
- Verify vendor compliance certifications
- Review vendor security questionnaire
- Conduct ongoing vendor risk assessments

Share only minimum necessary data with vendors. Document vendor access in the vendor management system.

## Training and Awareness

### Required Training
All employees must complete:
- Security Awareness Training (annually)
- Data Privacy Training (annually)
- Code of Conduct (annually)
- Anti-Harassment and Discrimination Prevention (annually)

Additional role-specific training may be required for employees handling sensitive data or with elevated access privileges.

### Staying Current
Security threats evolve constantly. Stay informed:
- Read security updates posted in #security-announcements
- Attend quarterly security town halls
- Review monthly security newsletters
- Report suspicious activity promptly
- Apply critical security updates immediately when notified

## Consequences of Non-Compliance

Failure to comply with security and compliance policies may result in:
- Mandatory retraining
- Loss of system access privileges
- Formal disciplinary action up to and including termination
- Legal liability for the company and individual
- Regulatory fines and penalties

If you have questions about compliance requirements or need guidance on a specific situation, contact compliance@company.com.

Security and compliance are everyone's responsibility. Thank you for doing your part to protect our company, customers, and colleagues.`,
  },
  {
    name: 'Frequently Asked Questions',
    documentType: 'faq',
    content: `# Frequently Asked Questions (FAQ)

## Benefits and Compensation

**Q: When am I eligible for health insurance benefits?**
A: New employees are eligible for health insurance benefits on their first day of employment. You have 30 days from your start date to enroll. If you miss this window, you'll need to wait until the next open enrollment period in November unless you experience a qualifying life event.

**Q: How much does the company contribute to my 401(k)?**
A: The company matches 100% of your contributions up to 4% of your salary, and 50% of contributions between 4-6%. For example, if you contribute 6% of your salary, the company will contribute 5% (4% + 0.5×2%). You're immediately eligible to participate, but company contributions vest over 4 years.

**Q: What happens to my stock options if I leave the company?**
A: When you leave the company, you have 90 days to exercise any vested stock options. Unvested options are forfeited. The exercise price is the fair market value on your original grant date. After 90 days, unexercised vested options expire.

**Q: Can I negotiate my salary during performance reviews?**
A: Compensation discussions happen during performance review cycles in January and July. Merit increases are tied to performance ratings. If you believe your compensation doesn't reflect your contributions or market rates, schedule a discussion with your manager ahead of the review cycle.

**Q: Is there a referral bonus for recommending candidates?**
A: Yes! Employees receive a $2,000 referral bonus when their referred candidate is hired and completes 90 days of employment. Some specialized or hard-to-fill roles may have higher referral bonuses. Check the careers page for current openings and bonus amounts.

## Time Off and Leave

**Q: How do I request time off?**
A: Submit PTO requests through BambooHR at least 2 weeks in advance for manager approval. For last-minute emergencies, contact your manager directly via phone or Slack. Remember to mark your calendar and set up Slack away status when you're out.

**Q: Can I take unpaid time off if I've used all my PTO?**
A: Unpaid leave may be granted at manager discretion for extenuating circumstances. Submit requests to your manager and HR for approval. Extended unpaid leave may impact benefits eligibility.

**Q: Do I need to provide a doctor's note for sick leave?**
A: Doctor's notes are required only for sick leave absences longer than 3 consecutive days. For shorter absences, simply notify your manager and mark yourself out sick in BambooHR.

**Q: What happens to unused PTO at the end of the year?**
A: You can carry over up to 5 days of unused PTO to the next calendar year. Any PTO exceeding 5 days is forfeited on December 31st. The company does not pay out unused PTO except upon termination in states where required by law.

**Q: Can I use PTO in half-day increments?**
A: Yes, PTO can be taken in half-day (4-hour) or full-day (8-hour) increments. Submit partial-day PTO requests in BambooHR just like full days. Some managers may allow hourly PTO increments for appointments; check your team's practice.

## Remote Work and Office

**Q: How many days per week can I work remotely?**
A: Employees may work remotely up to 3 days per week with manager approval. Your team may have specific in-office days for collaboration. Fully remote positions are limited to specific roles approved during hiring.

**Q: Can I work from a different state or country?**
A: Temporary work from another location (under 2 weeks) generally doesn't require approval, but inform your manager. Extended or permanent relocation requires HR approval due to tax, legal, and compensation implications. International remote work has significant restrictions.

**Q: Is there a home office stipend for remote workers?**
A: Eligible employees working remotely 2+ days per week can receive a one-time home office equipment stipend of up to $500. Submit requests with itemized receipts through Expensify. Recurring internet reimbursement is $50/month for fully remote employees.

**Q: What are the office parking options?**
A: The office building has a connected parking garage. Your employee badge provides access to levels 2-5. Parking is included at no cost to employees. Visitor parking is available on level 1; notify reception to validate guest parking.

**Q: Are there shower facilities if I bike to work?**
A: Yes, shower facilities and bike storage are located in the basement level. Access your badge at the basement entrance. The company encourages bike commuting and participation in our bike-to-work program.

## IT and Systems

**Q: Who do I contact for IT support?**
A: Email support@company.com or use the #it-support Slack channel. For urgent issues impacting your ability to work, call the IT helpdesk at ext. 8888. Standard support hours are 8 AM - 6 PM PT Monday through Friday.

**Q: Can I use my personal laptop for work?**
A: Personal devices must meet security requirements and have company endpoint protection installed. Contact IT for BYOD (Bring Your Own Device) setup. Company-issued devices are strongly preferred, especially for roles accessing confidential data.

**Q: How do I get access to a system or tool?**
A: Submit access requests through the IT service portal or email support@company.com. Include the system name, reason for access, and manager approval if required. Most access requests are processed within 2 business days.

**Q: What should I do if I forget my password?**
A: Use the self-service password reset tool at reset.company.com. You'll need to verify your identity via email or SMS. If you can't reset your password, contact IT support. Never share passwords with anyone, including IT staff.

**Q: Can I install software on my company laptop?**
A: Software from the approved catalog can be self-installed through the company software portal. Other software requires security review and approval. Submit requests to IT. Never install pirated or unauthorized software.

## Professional Development

**Q: How do I use my professional development budget?**
A: Each employee has $2,000 annually for conferences, courses, certifications, or professional memberships. Submit requests for pre-approval through the learning management system with cost estimates and business justification. Keep receipts and submit for reimbursement through Expensify.

**Q: Does the company pay for certification exams?**
A: Yes, certification costs are covered under your professional development budget. If you fail an exam, one retake is covered. Study materials and prep courses also count toward your budget.

**Q: Can I attend conferences or travel for professional development?**
A: Conference attendance is encouraged and covered under professional development budgets plus travel expenses. Submit requests at least 6 weeks in advance. Priority is given to conferences where you're speaking or presenting.

**Q: Are there internal training resources?**
A: The company provides access to online learning platforms including LinkedIn Learning, Coursera, and Pluralsight. Technical teams have additional specialized resources. Check the learning management system for available courses.

## Career and Performance

**Q: How often will I have performance reviews?**
A: Formal performance reviews occur twice annually in January and July. Managers should provide continuous feedback throughout the year. Regular 1-on-1 meetings (weekly or bi-weekly) are the best forum for ongoing performance discussions.

**Q: What are the performance rating levels?**
A: Performance ratings are: Exceeds Expectations (top 10-15%), Meets Expectations (majority of employees), Needs Improvement, and Unsatisfactory. Ratings impact merit increases, bonuses, and promotion eligibility.

**Q: How do internal promotions work?**
A: Open positions are posted internally before external hiring. You must be in your current role for at least 12 months before applying for promotion. Work with your manager on career development plans and skill-building for advancement.

**Q: Can I transfer to a different team or department?**
A: Internal transfers are encouraged for career development. Discuss your interests with your current manager first. You must be in your current role for at least 12 months and in good standing. Both current and new managers must approve the transfer.

**Q: What if I'm not meeting performance expectations?**
A: If your performance doesn't meet expectations, your manager will work with you on a Performance Improvement Plan (PIP). PIPs typically last 60-90 days with clear goals and support. Successful completion of a PIP allows you to continue in your role.

## Company Culture and Events

**Q: When are company all-hands meetings?**
A: All-hands meetings are held on the first Thursday of each month at 3 PM PT. They're mandatory for all employees. Recordings are available in Confluence for those who cannot attend live. Topics include company performance, strategic updates, and departmental highlights.

**Q: How do I join employee resource groups?**
A: Employee Resource Groups (ERGs) are voluntary groups supporting diversity and inclusion. Current ERGs include Women in Tech, Pride Alliance, Black Excellence, Parents Network, and Veterans Group. Join via Slack channels or contact ERG leaders listed in Confluence.

**Q: What should I wear to the office?**
A: Office dress code is business casual. Most employees wear jeans and collared shirts or blouses. Avoid overly casual items like gym clothes, flip-flops, or clothing with offensive graphics. Dress more formally for client meetings or important presentations.

**Q: Are family members allowed at company events?**
A: Spouses, partners, and children are welcome at designated family-friendly events including the annual summer picnic and holiday party. Quarterly team events are typically employee-only but check with your manager. Guests must be registered in advance for catering and space planning.

## General Questions

**Q: How do I update my personal information (address, phone, emergency contact)?**
A: Update personal information in BambooHR under My Info. Keep emergency contact information current. Notify HR of legal name changes and provide supporting documentation.

**Q: Where can I find company policies?**
A: All company policies are available in Confluence under the HR Policies space. Key policies are also referenced in BambooHR. If you can't find what you need, contact hr@company.com.

**Q: How do I submit an expense report?**
A: Use Expensify to submit expense reports. Take photos of receipts and categorize expenses correctly. Most expense reports are approved and reimbursed within 5 business days. Per diem rates and expense policies are in Confluence.

**Q: Who do I contact about harassment or discrimination?**
A: Report harassment, discrimination, or violations of the code of conduct to HR immediately at hr@company.com or use the anonymous ethics hotline at 1-800-555-0199. All reports are taken seriously and investigated promptly.

**Q: How do I provide feedback about company policies or processes?**
A: We welcome feedback! Share suggestions with your manager, HR, or leadership. Anonymous feedback can be submitted through the quarterly engagement surveys. The #feedback Slack channel is also monitored by leadership.`,
  },
];
