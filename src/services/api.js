/**
 * API Service — Centralized HTTP client for backend communication.
 * All frontend pages use this to fetch/mutate data from the Express backend.
 *
 * Dev Bypass Mode:
 *   When Firebase is not configured and we're in demo mode, this module
 *   sends `Authorization: Bearer dev-bypass` + `X-Dev-User-Id: <id>` so the
 *   backend auth middleware can load the DB user without a real Firebase token.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// ─── Auth Token Resolution ─────────────────────────────────

/**
 * Get the Firebase ID token for the current user.
 * In demo mode, returns the dev-bypass sentinel string.
 */
async function getAuthToken() {
    // Check if we're in demo/dev bypass mode (stored by AuthContext)
    if (typeof window !== 'undefined') {
        const devUserId = localStorage.getItem('dev_user_id');
        if (devUserId) {
            return 'dev-bypass';
        }
    }
    try {
        const { auth } = await import('@/services/firebase');
        const user = auth?.currentUser;
        if (user) {
            // forceRefresh=true so we always get a non-expired token (Firebase tokens expire after 1h)
            return user.getIdToken(true);
        }
    } catch {
        // Firebase not configured
    }
    return null;
}

/**
 * Get the dev user ID stored in localStorage (demo mode only).
 */
function getDevUserId() {
    if (typeof window !== 'undefined') {
        return localStorage.getItem('dev_user_id');
    }
    return null;
}

// ─── Core Fetch Wrapper ───────────────────────────────────

/**
 * Core fetch wrapper with auth headers and error handling.
 */
async function apiFetch(path, options = {}) {
    const token = await getAuthToken();
    const devUserId = getDevUserId();

    const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(devUserId ? { 'X-Dev-User-Id': devUserId } : {}),
        ...options.headers,
    };

    const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

    // Check if the response is actually JSON before parsing
    const contentType = res.headers.get('content-type');
    let data = {};

    if (contentType && contentType.includes('application/json')) {
        data = await res.json();
    } else {
        // Not a JSON response — likely a 404 HTML page or empty response
        const textBody = await res.text();
        throw new Error(`API Error ${res.status}: Server did not return JSON. (URL: ${API_BASE}${path}) ${textBody.slice(0, 100)}`);
    }

    if (!res.ok) {
        throw new Error(data.message || `API Error: ${res.status}`);
    }
    return data;
}

// ─── Auth ─────────────────────────────────────────────────

/** POST /api/auth/login — Register or retrieve user after Firebase auth */
export async function apiLogin(metadata = {}) {
    return apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify(metadata)
    });
}

/** POST /api/auth/otp/send — Generate and send OTP */
export async function apiSendOtp(email) {
    return apiFetch('/auth/otp/send', {
        method: 'POST',
        body: JSON.stringify({ email })
    });
}

/** POST /api/auth/otp/verify — Verify OTP */
export async function apiVerifyOtp(email, code) {
    return apiFetch('/auth/otp/verify', {
        method: 'POST',
        body: JSON.stringify({ email, code })
    });
}

/** GET /api/auth/profile — Get current user's DB profile */
export async function apiGetProfile() {
    return apiFetch('/auth/profile');
}

// ─── Users ────────────────────────────────────────────────

/** GET /api/users/leaderboard */
export async function apiGetLeaderboard(limit = 20) {
    return apiFetch(`/users/leaderboard?limit=${limit}`);
}

/** GET /api/users/achievements */
export async function apiGetAchievements() {
    return apiFetch('/users/achievements');
}

/** PATCH /api/users/profile */
export async function apiUpdateProfile(data) {
    return apiFetch('/users/profile', { method: 'PATCH', body: JSON.stringify(data) });
}

/** GET /api/users/:id/progress */
export async function apiGetProgress(userId) {
    return apiFetch(`/users/${userId}/progress`);
}

// ─── Courses ──────────────────────────────────────────────

/** GET /api/courses */
export async function apiGetCourses(filters = {}) {
    const params = new URLSearchParams();
    if (filters.subject) params.set('subject', filters.subject);
    if (filters.grade) params.set('grade', filters.grade);
    const qs = params.toString();
    return apiFetch(`/courses${qs ? `?${qs}` : ''}`);
}

/** GET /api/courses/:id */
export async function apiGetCourse(id) {
    return apiFetch(`/courses/${id}`);
}

/** POST /api/courses/:id/enroll */
export async function apiEnrollCourse(courseId) {
    return apiFetch(`/courses/${courseId}/enroll`, { method: 'POST' });
}

/** GET /api/courses/my */
export async function apiGetMyCourses() {
    return apiFetch('/courses/my');
}

// ─── Classrooms ───────────────────────────────────────────

/** GET /api/classrooms/my */
export async function apiGetMyClassrooms() {
    return apiFetch('/classrooms/my');
}

/** GET /api/classrooms/:id */
export async function apiGetClassroom(id) {
    return apiFetch(`/classrooms/${id}`);
}

/** POST /api/classrooms — Create a new classroom (Teacher) */
export async function apiCreateClassroom(data) {
    return apiFetch('/classrooms', { method: 'POST', body: JSON.stringify(data) });
}

/** GET /api/classrooms/teacher-dashboard — Teacher dashboard data */
export async function apiGetTeacherDashboard() {
    return apiFetch('/classrooms/teacher-dashboard');
}

/** POST /api/classrooms/join */
export async function apiJoinClassroom(code) {
    return apiFetch('/classrooms/join', { method: 'POST', body: JSON.stringify({ code }) });
}

/** GET /api/classrooms/:id/posts */
export async function apiGetClassroomPosts(id) {
    return apiFetch(`/classrooms/${id}/posts`);
}

/** POST /api/classrooms/:id/posts */
export async function apiCreateClassroomPost(id, data) {
    return apiFetch(`/classrooms/${id}/posts`, { method: 'POST', body: JSON.stringify(data) });
}

/** DELETE /api/classrooms/:id — Delete a classroom (Teacher) */
export async function apiDeleteClassroom(id) {
    return apiFetch(`/classrooms/${id}`, { method: 'DELETE' });
}

/** DELETE /api/classrooms/:id/members/:userId — Remove a member (Teacher) */
export async function apiRemoveMember(classroomId, userId) {
    return apiFetch(`/classrooms/${classroomId}/members/${userId}`, { method: 'DELETE' });
}

/** POST /api/classrooms/:id/leave — Leave a classroom (Student) */
export async function apiLeaveClassroom(id) {
    return apiFetch(`/classrooms/${id}/leave`, { method: 'POST' });
}

/** 
 * POST /api/upload — Generic file upload
 * @param {File} file 
 */
export async function apiUploadFile(file) {
    const token = await getAuthToken();
    const devUserId = getDevUserId();
    const formData = new FormData();
    formData.append('file', file);

    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (devUserId) headers['X-Dev-User-Id'] = devUserId;

    const res = await fetch(`${API_BASE}/upload`, {
        method: 'POST',
        headers,
        body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Upload failed');
    return data;
}

/** 
 * POST /api/courses/:id/modules — Add a module to a course (Teacher)
 */
export async function apiAddModule(courseId, moduleData) {
    return apiFetch(`/courses/${courseId}/modules`, { method: 'POST', body: JSON.stringify(moduleData) });
}

/**
 * PUT /api/modules/:moduleId — Update a module (Teacher)
 */
export async function apiUpdateModule(moduleId, data) {
    return apiFetch(`/modules/${moduleId}`, { method: 'PUT', body: JSON.stringify(data) });
}

/**
 * DELETE /api/modules/:moduleId — Delete a module (Teacher)
 */
export async function apiDeleteModule(moduleId) {
    return apiFetch(`/modules/${moduleId}`, { method: 'DELETE' });
}

// ─── Quiz ─────────────────────────────────────────────────

/** GET /api/quiz/:moduleId — Fetch quiz questions */
export async function apiGetQuizModule(moduleId) {
    return apiFetch(`/quiz/${moduleId}`);
}

/** POST /api/quiz/:moduleId/submit */
export async function apiSubmitQuiz(moduleId, answers) {
    return apiFetch(`/quiz/${moduleId}/submit`, { method: 'POST', body: JSON.stringify({ answers }) });
}

// ─── Admin Master Routes ────────────────────────────────
/** GET /api/admin/stats */
export async function apiGetAdminStats() {
    return apiFetch('/admin/stats');
}

/** DELETE /api/admin/users/:userId */
export async function apiDeleteUser(userId) {
    return apiFetch(`/admin/users/${userId}`, { method: 'DELETE' });
}

// ─── Module Completion ────────────────────────────────────

/** POST /api/modules/:moduleId/complete — Complete a module and earn XP */
export async function apiCompleteModule(moduleId, data = {}) {
    return apiFetch(`/modules/${moduleId}/complete`, { method: 'POST', body: JSON.stringify(data) });
}

/** GET /api/courses/:id/progress — Get user's completed module IDs for a course */
export async function apiGetCourseProgress(courseId) {
    return apiFetch(`/courses/${courseId}/progress`);
}

// ─── Analytics & Stats ────────────────────────────────────

/** GET /api/users/analytics — Dashboard chart data from DB */
export async function apiGetAnalytics() {
    return apiFetch('/users/analytics');
}

/** GET /api/users/profile-stats — Profile stats: courses, quizzes, weekly XP, streak */
export async function apiGetProfileStats() {
    return apiFetch('/users/profile-stats');
}

/** POST /api/upload/avatar — Upload avatar image, returns { avatarUrl } */
export async function apiUploadAvatar(file) {
    const token = await getAuthToken();
    const devUserId = getDevUserId();
    const formData = new FormData();
    formData.append('avatar', file);

    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (devUserId) headers['X-Dev-User-Id'] = devUserId;

    const res = await fetch(`${API_BASE.replace('/api', '')}/api/upload/avatar`, {
        method: 'POST',
        headers,
        body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Upload failed');
    return data;
}
