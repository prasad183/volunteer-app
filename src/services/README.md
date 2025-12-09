# Services

This directory contains API and service integration files.

## Files

- `api.ts` - HTTP API client for making requests to backend services
- Future: `firebase.ts` - Firebase configuration and setup (if using Firebase)

## Usage

```typescript
import apiService from './services/api';

// Example usage
const response = await apiService.get('/volunteer-opportunities');
if (response.success) {
  console.log(response.data);
}
```

