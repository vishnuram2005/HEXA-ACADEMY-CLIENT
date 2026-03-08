/**
 * Firebase Error Codes to User-Friendly Messages Mapping.
 * Maps technical Firebase Auth error keys to readable strings.
 */
export const MAP_FIREBASE_ERROR = (code) => {
    switch (code) {
        case 'auth/invalid-credential':
        case 'auth/user-not-found':
        case 'auth/wrong-password':
            return 'Invalid email or password. Please try again.';

        case 'auth/network-request-failed':
            return 'Network connection lost. Please check your internet.';

        case 'auth/email-already-in-use':
            return 'This email is already registered. Try signing in instead.';

        case 'auth/weak-password':
            return 'Password is too weak. Please use at least 6 characters.';

        case 'auth/too-many-requests':
            return 'Too many failed attempts. Account temporarily locked. Try again later.';

        case 'auth/user-disabled':
            return 'This account has been disabled. Please contact support.';

        case 'auth/operation-not-allowed':
            return 'Email/Password sign-in is not enabled. Contact admin.';

        case 'auth/invalid-email':
            return 'Please enter a valid email address.';

        default:
            return 'Authentication failed. Please try again.';
    }
};
