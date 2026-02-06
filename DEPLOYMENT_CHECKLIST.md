# Production Deployment Checklist

Use this checklist to ensure a smooth production deployment of the RAG system.

## Pre-Deployment

### Code Quality
- [x] TypeScript compilation passes (`npm run typecheck`)
- [x] Build succeeds without errors (`npm run build`)
- [x] All tests pass (if applicable)
- [x] Code reviewed and approved
- [x] Documentation complete (README, ARCHITECTURE, SETUP)

### Configuration
- [ ] Environment variables set in production
  - [ ] `VITE_SUPABASE_URL` (in Vercel/hosting)
  - [ ] `VITE_SUPABASE_ANON_KEY` (in Vercel/hosting)
  - [ ] `GROQ_API_KEY` (in Supabase Edge Functions secrets)
- [ ] CORS configuration updated for production domain
- [ ] Rate limiting configured (if needed)
- [ ] Logging level appropriate for production

### Database
- [ ] Database migrations applied
- [ ] pgvector extension enabled
- [ ] Tables created (documents, document_chunks, query_logs)
- [ ] Indexes created and optimized
- [ ] RLS policies configured correctly
- [ ] Backup strategy in place
- [ ] Point-in-time recovery enabled (Supabase Pro)

### Edge Functions
- [ ] Both edge functions deployed
  - [ ] `ingest-document`
  - [ ] `query-knowledge-base`
- [ ] Function environment variables set
- [ ] Function logs accessible
- [ ] Function timeouts configured
- [ ] Function memory limits appropriate

### Data
- [ ] Production documents prepared
- [ ] Mock documents removed or replaced
- [ ] Documents ingested and indexed
- [ ] Sample queries tested
- [ ] Edge cases verified

## Security

### Authentication & Authorization
- [ ] Consider adding Supabase Auth for user tracking
- [ ] RLS policies reviewed and tested
- [ ] Service role key never exposed to client
- [ ] API keys stored securely (never in code)

### Input Validation
- [ ] Query length limits enforced
- [ ] Document size limits enforced
- [ ] Special character handling tested
- [ ] SQL injection prevention verified (parameterized queries)

### Data Protection
- [ ] Sensitive data handling reviewed
- [ ] PII not logged
- [ ] Compliance requirements met (GDPR, CCPA, etc.)
- [ ] Data retention policy implemented

### Network Security
- [ ] HTTPS enforced
- [ ] CORS properly configured
- [ ] Rate limiting implemented
- [ ] DDoS protection considered

## Monitoring & Observability

### Logging
- [ ] Edge function logs accessible
- [ ] Database query logs enabled
- [ ] Error tracking configured
- [ ] Log retention policy set

### Metrics
- [ ] Query latency monitored
- [ ] Error rate tracked
- [ ] Refusal rate monitored
- [ ] Similarity score distributions analyzed

### Alerts
- [ ] High error rate alert (>5%)
- [ ] High latency alert (p99 >10s)
- [ ] Database connection failure alert
- [ ] API quota near limit alert

### Dashboards
- [ ] Query volume over time
- [ ] Average response time
- [ ] Top queries
- [ ] Document usage statistics

## Performance

### Optimization
- [ ] Database indexes verified
- [ ] HNSW index parameters tuned
- [ ] Query caching strategy considered
- [ ] CDN configured for static assets

### Capacity Planning
- [ ] Expected query volume estimated
- [ ] Database size projected
- [ ] API rate limits verified
- [ ] Cost estimates calculated

### Load Testing
- [ ] Concurrent user load tested
- [ ] Peak load scenarios tested
- [ ] Failure modes under load verified
- [ ] Auto-scaling tested (if applicable)

## User Experience

### Functionality
- [ ] All features working in production environment
- [ ] Example queries tested
- [ ] Error messages user-friendly
- [ ] Loading states appropriate
- [ ] Source citations accurate

### Accessibility
- [ ] Keyboard navigation works
- [ ] Screen reader compatible
- [ ] Color contrast sufficient (WCAG AA)
- [ ] Focus indicators visible

### Browser Compatibility
- [ ] Chrome tested
- [ ] Firefox tested
- [ ] Safari tested
- [ ] Mobile browsers tested

### Performance
- [ ] Page load time acceptable (<3s)
- [ ] Time to interactive acceptable (<5s)
- [ ] Query response time acceptable (<5s)
- [ ] No memory leaks

## Documentation

### User Documentation
- [ ] Usage guide available
- [ ] Example queries documented
- [ ] FAQ created
- [ ] Support contact information provided

### Technical Documentation
- [ ] API documentation complete
- [ ] Architecture diagrams updated
- [ ] Deployment procedures documented
- [ ] Troubleshooting guide available

### Internal Documentation
- [ ] Runbook created for on-call
- [ ] Incident response procedures documented
- [ ] Rollback procedures tested
- [ ] Team trained on system

## Deployment Process

### Pre-Deployment
- [ ] Backup current production data
- [ ] Notify stakeholders of deployment
- [ ] Schedule maintenance window (if needed)
- [ ] Prepare rollback plan

### Deployment Steps
1. [ ] Deploy database migrations (if any new ones)
2. [ ] Deploy edge functions
3. [ ] Deploy frontend to hosting provider
4. [ ] Verify environment variables
5. [ ] Run smoke tests
6. [ ] Monitor logs for errors

### Post-Deployment
- [ ] Verify all features working
- [ ] Check error rates in logs
- [ ] Monitor query latency
- [ ] Test critical user flows
- [ ] Confirm backups running
- [ ] Update status page (if applicable)

## Post-Launch

### Week 1
- [ ] Daily log reviews
- [ ] Query log analysis
- [ ] User feedback collection
- [ ] Performance monitoring
- [ ] Incident response ready

### Week 2-4
- [ ] Weekly performance reviews
- [ ] Refusal rate analysis
- [ ] Top queries documentation
- [ ] Missing information identified
- [ ] Optimization opportunities noted

### Ongoing
- [ ] Monthly security reviews
- [ ] Quarterly capacity planning
- [ ] Regular document updates
- [ ] Continuous improvement based on usage
- [ ] Feature requests prioritized

## Rollback Plan

### Triggers for Rollback
- Error rate >10% for 5 minutes
- Critical functionality broken
- Data corruption detected
- Security vulnerability discovered

### Rollback Steps
1. [ ] Notify team of rollback decision
2. [ ] Revert frontend deployment
3. [ ] Revert edge function deployments (if needed)
4. [ ] Restore database backup (if needed)
5. [ ] Verify system stable on previous version
6. [ ] Communicate status to stakeholders
7. [ ] Debug issue in staging environment

## Success Criteria

### Launch Day
- [ ] Zero critical errors
- [ ] <5% error rate
- [ ] <5s p95 query latency
- [ ] >80% of queries answered (not refused)
- [ ] No security incidents

### First Week
- [ ] >90% uptime
- [ ] Positive user feedback
- [ ] No data loss incidents
- [ ] Response time SLA met
- [ ] All critical bugs resolved

### First Month
- [ ] >95% of queries provide useful answers
- [ ] <10% refusal rate
- [ ] User adoption growing
- [ ] Cost within budget
- [ ] Technical debt minimal

## Contact Information

### On-Call Rotation
- Primary: [Name/Contact]
- Secondary: [Name/Contact]
- Escalation: [Manager/Contact]

### Service Contacts
- Supabase Support: support@supabase.io
- Groq Support: https://community.groq.com
- Hosting Support: [Your hosting provider - e.g. Vercel]

### Internal Contacts
- Product Owner: [Name/Contact]
- Tech Lead: [Name/Contact]
- DevOps: [Name/Contact]

## Sign-Off

| Role | Name | Date | Signature |
|------|------|------|-----------|
| Tech Lead | | | |
| Product Owner | | | |
| Security Lead | | | |
| Operations Lead | | | |

## Notes

Use this section for deployment-specific notes, issues encountered, or deviations from the checklist.

---

**Last Updated**: [Date]
**Next Review**: [Date]
