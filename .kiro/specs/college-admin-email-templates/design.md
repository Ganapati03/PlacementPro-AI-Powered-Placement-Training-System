# Design Document

## Overview

This design document outlines the implementation of Email Template Selection functionality for the College Admin Panel in PlacementPro AI. The feature enhances the existing Students and Batches management sections by integrating email communication capabilities with pre-created templates, dynamic content personalization, and comprehensive logging.

The solution leverages the existing email infrastructure (EmailController, EmailTemplate model, and email utilities) while adding new UI components and API endpoints to support bulk email operations with template selection directly from the admin interface.

## Architecture

### System Integration Points

The feature integrates with several existing system components:

1. **Authentication & Authorization**: Utilizes existing `protect` and `authorize` middleware to ensure only college admins can access the functionality
2. **Email Infrastructure**: Extends the current `emailController.js` and `sendBulkEmail` endpoint
3. **Template System**: Integrates with existing `EmailTemplate` model and `templateController.js`
4. **Student Management**: Leverages existing `adminController.getAllStudents` and college filtering logic
5. **Logging System**: Extends the current `EmailLog` model for audit trails

### Data Flow Architecture

```mermaid
graph TD
    A[College Admin UI] --> B[Student/Batch Selection]
    B --> C[Email Modal Component]
    C --> D[Template Selection API]
    D --> E[Email Template Service]
    C --> F[Bulk Email API]
    F --> G[Email Processing Service]
    G --> H[Template Personalization]
    H --> I[Email Delivery]
    I --> J[Email Logging]
    J --> K[Audit Trail Storage]
```

## Components and Interfaces

### Frontend Components

#### 1. Enhanced Student List Component (`CollegeStudentList`)

**Location**: `frontend/src/components/CollegeStudentList.tsx`

**Enhancements**:
- Add checkbox selection functionality for individual students
- Implement "Select All" functionality
- Add "Send Email" button with conditional enabling
- Integrate with email modal component

**Key Props**:
```typescript
interface CollegeStudentListProps {
  onEmailSelected: (students: Student[], recipientNames: string[]) => void;
}

interface Student {
  _id: string;
  name: string;
  email: string;
  department: string;
  year: string;
  batch: string;
}
```

#### 2. Enhanced Batch Management Component (`CollegeBatchManagement`)

**Location**: `frontend/src/components/CollegeBatchManagement.tsx`

**Enhancements**:
- Add "Send Email" button for each batch row
- Implement batch student retrieval for email operations
- Integrate with email modal component

**Key Props**:
```typescript
interface CollegeBatchManagementProps {
  onBatchEmailSelected: (batchId: string, students: Student[], batchName: string) => void;
}
```

#### 3. Email Composition Modal (`EmailComposer`)

**Location**: `frontend/src/components/EmailComposer.tsx`

**Features**:
- Template selection dropdown with preview
- Subject and body editing with template auto-fill
- Dynamic placeholder preview and validation
- Recipient count display
- Send confirmation dialog
- Progress tracking for bulk operations

**Component Interface**:
```typescript
interface EmailComposerProps {
  open: boolean;
  onClose: () => void;
  recipients: string[];
  recipientNames: string[];
  initialTemplateName?: string;
}

interface EmailTemplate {
  _id: string;
  name: string;
  subject: string;
  body: string;
}
```

#### 4. Template Preview Component (`TemplatePreview`)

**Location**: `frontend/src/components/TemplatePreview.tsx`

**Features**:
- Real-time template content preview
- Placeholder highlighting and validation
- Sample data substitution for preview

### Backend API Extensions

#### 1. Enhanced Admin Routes

**Location**: `backend/src/routes/adminRoutes.js`

**New Endpoints**:
```javascript
// Get students for email operations (with batch filtering)
router.get('/students/email-targets', getEmailTargetStudents);

// Get batch students for email operations  
router.get('/batches/:batchId/students', getBatchStudents);

// Send bulk email with template
router.post('/send-bulk-email', sendBulkEmailWithTemplate);
```

#### 2. Enhanced Admin Controller

**Location**: `backend/src/controllers/adminController.js`

**New Functions**:
```javascript
// Get students formatted for email operations
const getEmailTargetStudents = asyncHandler(async (req, res) => {
  // Implementation details in next section
});

// Get students in a specific batch
const getBatchStudents = asyncHandler(async (req, res) => {
  // Implementation details in next section  
});

// Send bulk email with template integration
const sendBulkEmailWithTemplate = asyncHandler(async (req, res) => {
  // Implementation details in next section
});
```

#### 3. Email Service Extensions

**Location**: `backend/src/services/emailService.js` (new file)

**Features**:
- Template processing and placeholder replacement
- Bulk email queue management
- Error handling and retry logic
- Progress tracking for large batches

## Data Models

### Enhanced Email Log Model

The existing `EmailLog` model will be extended to support template-based operations:

```javascript
// Additional fields for existing EmailLog model
const emailLogSchema = new mongoose.Schema({
  // ... existing fields ...
  templateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'EmailTemplate',
    required: false
  },
  placeholderData: {
    type: Map,
    of: String,
    default: new Map()
  },
  batchInfo: {
    batchId: String,
    batchName: String,
    department: String,
    year: String
  },
  // ... rest of existing schema
});
```

### Student Selection Data Structure

```typescript
interface StudentSelection {
  selectedStudents: Student[];
  selectionType: 'individual' | 'batch' | 'filtered';
  filterCriteria?: {
    department?: string;
    year?: string;
    section?: string;
  };
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Now I'll analyze the acceptance criteria to determine which ones are testable as properties.

### Converting EARS to Properties

Based on the prework analysis, I'll convert the testable acceptance criteria into universally quantified properties, eliminating redundancy where possible:

**Property 1: Student Selection Button State Management**
*For any* student selection state (empty or non-empty), the "Send Email" button should be enabled only when one or more students are selected, and disabled when no students are selected
**Validates: Requirements 1.2, 1.3, 9.1, 9.2**

**Property 2: College-Based Data Filtering**
*For any* college admin user, all displayed students and batches should belong only to that admin's college, and no cross-college data should be accessible
**Validates: Requirements 1.5, 2.4, 6.2**

**Property 3: Email Modal Interaction**
*For any* valid button click on "Send Email", the system should open the email composition modal with the correct recipients pre-loaded
**Validates: Requirements 1.4, 2.2**

**Property 4: Template Selection and Auto-fill**
*For any* selected email template, the system should auto-fill the subject and body fields with the template content and allow manual editing of the populated content
**Validates: Requirements 3.2, 3.3, 7.3**

**Property 5: Template Access Control**
*For any* user role, only email templates accessible to that role should be displayed and available for selection
**Validates: Requirements 3.5, 6.1, 6.5**

**Property 6: Dynamic Placeholder Replacement**
*For any* email template containing placeholders ({{student_name}}, {{department}}, {{batch}}, {{exam_name}}), the system should replace all placeholders with corresponding student data, and leave unchanged any placeholders with missing data
**Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5**

**Property 7: Bulk Email Processing**
*For any* list of selected students, the system should send individual personalized emails to each recipient and continue processing all recipients even if some emails fail
**Validates: Requirements 5.1, 5.4**

**Property 8: Cross-College Security Enforcement**
*For any* attempt to send emails to students outside the admin's college, the system should prevent the operation and return an appropriate error message
**Validates: Requirements 6.3, 6.4**

**Property 9: Form Validation**
*For any* email composition attempt, the system should validate that subject and body fields are not empty before allowing the send operation
**Validates: Requirements 7.5**

**Property 10: Email Logging and Audit Trail**
*For any* email sending operation (successful or failed), the system should create a log entry with complete metadata including template used, recipient count, timestamp, status, and failure reasons when applicable
**Validates: Requirements 8.1, 8.3**

**Property 11: Log Filtering and Retrieval**
*For any* log filtering criteria (date range, template, status), the system should return only log entries that match all specified criteria
**Validates: Requirements 8.2, 8.4**

**Property 12: Bulk Operation Result Reporting**
*For any* bulk email operation, the system should provide accurate counts of successful and failed sends, and display appropriate progress feedback during processing
**Validates: Requirements 5.3, 5.5, 9.4**

**Property 13: Template Integration and Error Handling**
*For any* interaction with the Email Templates API, the system should handle both successful responses and error conditions gracefully, including empty template lists and API failures
**Validates: Requirements 10.1, 10.2, 10.3, 10.4**

**Property 14: Recipient Count Accuracy**
*For any* email composition session, the displayed recipient count should always match the actual number of selected recipients
**Validates: Requirements 2.3, 7.4**

**Property 15: Template Preview Generation**
*For any* selected template with sample student data, the system should generate an accurate preview showing how the template will appear with placeholders replaced
**Validates: Requirements 3.4, 7.2**

## Error Handling

### Client-Side Error Handling

1. **Network Failures**: Implement retry logic for API calls with exponential backoff
2. **Template Loading Errors**: Provide fallback to manual composition when templates cannot be loaded
3. **Validation Errors**: Display inline validation messages for form fields
4. **Bulk Operation Failures**: Show detailed error information for failed email sends

### Server-Side Error Handling

1. **Authentication Failures**: Return 401 status with clear error messages
2. **Authorization Failures**: Return 403 status when users attempt cross-college operations
3. **Template Processing Errors**: Log errors and continue with partial processing
4. **Email Service Failures**: Implement queue-based retry mechanism for failed sends
5. **Database Errors**: Ensure transactional integrity for logging operations

### Error Recovery Strategies

1. **Partial Success Handling**: Allow users to retry failed emails from bulk operations
2. **Template Fallback**: Enable manual composition when template system is unavailable
3. **Offline Capability**: Cache templates locally for offline composition
4. **Progress Preservation**: Save draft emails to prevent data loss during failures

## Testing Strategy

### Dual Testing Approach

The testing strategy employs both unit testing and property-based testing to ensure comprehensive coverage:

**Unit Tests**: Focus on specific examples, edge cases, and integration points
- Template selection UI interactions
- Email modal component behavior
- API endpoint responses
- Error message formatting
- Access control edge cases

**Property-Based Tests**: Verify universal properties across all inputs
- Template placeholder replacement with random student data
- Bulk email processing with varying recipient counts
- Access control with different user roles and college assignments
- Form validation with various input combinations
- Logging accuracy across different operation scenarios

### Property-Based Testing Configuration

**Testing Framework**: Use Jest with fast-check library for property-based testing
**Minimum Iterations**: 100 iterations per property test
**Test Tagging**: Each property test must reference its design document property

**Tag Format**: `Feature: college-admin-email-templates, Property {number}: {property_text}`

### Testing Data Generation

**Student Data Generators**:
- Random student objects with valid email addresses
- Various college, department, and batch combinations
- Edge cases like missing optional fields

**Template Data Generators**:
- Templates with different placeholder combinations
- Templates with malformed placeholders
- Empty and oversized template content

**User Role Generators**:
- Different admin roles and college associations
- Invalid and expired authentication tokens
- Cross-college access attempts

### Integration Testing

**API Integration Tests**:
- Email template service integration
- Bulk email service integration
- Authentication middleware integration
- Database transaction integrity

**UI Integration Tests**:
- Modal component integration with parent components
- Form state management across component boundaries
- Real-time updates from template changes

### Performance Testing

**Load Testing Scenarios**:
- Bulk email operations with 1000+ recipients
- Concurrent admin users accessing the system
- Template loading with large template libraries
- Database query performance under load

**Performance Benchmarks**:
- Email modal should open within 500ms
- Template selection should respond within 200ms
- Bulk email processing should handle 100 emails/minute
- Log queries should return results within 1 second

## Implementation Notes

### Technology Stack Integration

**Frontend Dependencies**:
- Existing Radix UI components for consistent styling
- React Hook Form for form state management
- Existing API client (`api.js`) for backend communication
- Existing modal patterns from AdminDashboard component

**Backend Dependencies**:
- Existing Express.js middleware for authentication
- Current MongoDB models and Mongoose ODM
- Existing email service utilities
- Current logging infrastructure

### Database Considerations

**Indexing Strategy**:
- Add compound index on EmailLog (sender, createdAt) for efficient log queries
- Add index on User (college, role) for student filtering
- Consider partitioning EmailLog by date for large-scale deployments

**Data Migration**:
- No schema changes required for existing models
- Optional: Add templateId field to existing EmailLog entries (nullable)

### Security Considerations

**Input Validation**:
- Sanitize all email content to prevent XSS attacks
- Validate email addresses before sending
- Limit template content size to prevent DoS attacks

**Rate Limiting**:
- Implement rate limiting for bulk email operations
- Prevent abuse through excessive API calls
- Monitor and alert on unusual email volumes

**Data Privacy**:
- Ensure email logs comply with data retention policies
- Implement secure deletion of sensitive email content
- Audit trail for all email operations

### Scalability Considerations

**Email Queue Management**:
- Implement Redis-based queue for large bulk operations
- Add worker processes for email sending
- Implement circuit breaker pattern for email service failures

**Caching Strategy**:
- Cache email templates in Redis for faster loading
- Implement template version management
- Cache student lists with appropriate TTL

**Monitoring and Alerting**:
- Track email delivery rates and failures
- Monitor API response times and error rates
- Alert on unusual patterns or system failures