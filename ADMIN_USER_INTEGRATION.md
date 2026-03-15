# Admin User Dropdown Component - Integration Guide

## Overview

This guide shows how to integrate the **AdminUser dropdown component** with your React admin dashboard. The component provides user profile menu functionality with logout capabilities.

## Files Created

1. **`src/context/AuthContext.jsx`** - Authentication context provider
2. **`src/components/AdminUser.jsx`** - Admin user dropdown component
3. **`src/hooks/useAuth.js`** - Custom hook for accessing auth context
4. **`src/components/Sidebar`** - Updated sidebar with AdminUser integration

## Setup Instructions

### Step 1: Wrap Your App with AuthProvider

Update your **`src/main.jsx`** or where your app is rendered:

```jsx
import { AuthProvider } from "./context/AuthContext";
import App from "./App";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </AuthProvider>
  </React.StrictMode>
);
```

### Step 2: Use the AdminUser Component in Your Sidebar

The `Sidebar` component already includes the `AdminUser` component. If you need to add it elsewhere:

```jsx
import AdminUser from "./AdminUser";

export default function YourComponent() {
  return (
    <div>
      <AdminUser />
    </div>
  );
}
```

### Step 3: Mock Login for Testing

To test the dropdown, login with test credentials. Update your **LoginPage.jsx**:

```jsx
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    
    // Mock user data
    const userData = {
      name: "Admin User",
      email: "admin@acadportal.edu",
    };
    
    // Mock token
    const token = "mock-token-" + Date.now();
    
    login(userData, token);
    navigate("/dashboard");
  };

  return (
    <form onSubmit={handleLogin}>
      {/* your form fields */}
      <button type="submit">Sign In</button>
    </form>
  );
}
```

### Step 4: Use the useAuth Hook in Components

To access user data and auth functions in any component:

```jsx
import { useAuth } from "../hooks/useAuth";

export default function MyComponent() {
  const { user, logout, isAuthenticated } = useAuth();

  return (
    <div>
      {isAuthenticated && <p>Welcome, {user.name}</p>}
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

## Features

### AdminUser Component Features

1. **Toggle Dropdown** - Click the admin user section to open/close dropdown
2. **Profile Info Display** - Shows user name and email
3. **Avatar Generation** - Auto-generates avatar from first letter of name
4. **Menu Items**:
   - **View Profile** - Navigates to `/profile`
   - **Account Settings** - Navigates to `/settings`
   - **Logout** - Clears auth data and redirects to login

### Click Outside Detection

The dropdown automatically closes when clicking outside of it using `useRef` and `useEffect`.

### Styling

The component uses scoped JSX styles with:
- Gradient backgrounds
- Smooth animations
- Hover effects
- Dark theme suited for admin dashboards
- Responsive design

## AuthContext API

### Functions

```javascript
// Login user
login(userData, authToken)

// Logout user (clears localStorage and state)
logout()

// Update user info
updateUser(userData)
```

### State Properties

```javascript
// User object
user: {
  name: string,
  email: string,
  // Add any other properties you need
}

// Authentication token
token: string

// Boolean flag for auth status
isAuthenticated: boolean
```

## Customization

### Add More User Fields

Update `AuthContext.jsx` to handle additional user data:

```jsx
const login = useCallback((userData, authToken) => {
  // userData can include: role, avatar, phone, department, etc.
  setUser(userData);
  setToken(authToken);
  localStorage.setItem("user", JSON.stringify(userData));
  localStorage.setItem("authToken", authToken);
}, []);
```

### Add More Menu Items

Update `AdminUser.jsx` to add more dropdown items:

```jsx
<button onClick={() => handleNavigate("/help")} className="dropdown-menu-item">
  <svg className="dropdown-icon" /* ... */>
  <span>Help & Support</span>
</button>
```

### Customize Colors

Edit the styles in `AdminUser.jsx`:

```jsx
.admin-user-avatar {
  background: linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%); /* Change colors */
}

.admin-user-button:hover {
  background: rgba(255, 255, 255, 0.1); /* Change hover color */
}
```

## Protected Routes Example

Create a protected route component that uses the auth context:

```jsx
import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// Usage in App.jsx
<Routes>
  <Route path="/login" element={<LoginPage />} />
  <Route
    path="/dashboard"
    element={
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    }
  />
</Routes>
```

## LocalStorage

The AuthContext automatically persists data to localStorage:

- **`user`** - User object stored as JSON
- **`authToken`** - Authentication token string

This allows sessions to persist across page refreshes. To clear data, the logout function removes these keys.

## Testing the Component

### Test Dropdown Toggle
1. Click on the Admin User section
2. Dropdown should appear with fade-in animation
3. Click again to close

### Test Navigation
1. Click "View Profile" → Navigate to `/profile` page
2. Click "Account Settings" → Navigate to `/settings` page
3. Dropdown should close after navigation

### Test Logout
1. Click "Logout" button
2. Auth context should be cleared
3. localStorage should be cleared
4. Should redirect to `/login`

## Troubleshooting

### "useAuth must be used within an AuthProvider"
- Ensure your app component is wrapped with `<AuthProvider>`
- Check that it's wrapping the component tree before your Sidebar

### Dropdown not closing on outside click
- Verify that `useRef` and `useEffect` are properly imported
- Check browser console for JavaScript errors

### User data not persisting
- Verify localStorage is enabled in browser
- Check that user object is valid JSON

### Styles not applying
- Make sure browser supports scoped JSX styles (next-gen browsers do)
- Check for CSS conflicts with other stylesheets

## Future Enhancements

- Add profile picture upload
- Implement two-factor authentication
- Add theme switcher
- Add notification badge
- Implement session timeout
- Add activity log
- Role-based menu items

