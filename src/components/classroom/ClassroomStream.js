'use client';

/**
 * Classroom Stream — Google Classroom-style feed of posts and announcements.
 */

import { useState } from 'react';
import { apiUploadFile } from '@/services/api';

export function ClassroomStream({ posts = [], onCreatePost, userRole }) {
    const [content, setContent] = useState('');
    const [isExpanded, setIsExpanded] = useState(false);
    const [file, setFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);

    const handleFileChange = (e) => {
        if (e.target.files?.[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!content.trim() && !file) return;

        setIsUploading(true);
        try {
            let attachments = null;
            if (file) {
                const uploadRes = await apiUploadFile(file);
                if (uploadRes.success) {
                    attachments = [{
                        url: uploadRes.data.url,
                        name: uploadRes.data.name,
                        type: file.type
                    }];
                }
            }

            await onCreatePost?.({ content, attachments });
            setContent('');
            setFile(null);
            setIsExpanded(false);
        } catch (error) {
            console.error('Failed to post:', error);
            alert('Failed to share: ' + error.message);
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="space-y-4">
            {/* Post creation box */}
            {(userRole === 'TEACHER' || userRole === 'ADMIN') && (
                <div className="glass-card">
                    {!isExpanded ? (
                        <button
                            onClick={() => setIsExpanded(true)}
                            className="w-full text-left text-dark-400 hover:text-dark-300 transition-colors"
                        >
                            Announce something to your class...
                        </button>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-3">
                            <textarea
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                placeholder="Share with your class..."
                                className="input-field min-h-[100px] resize-none"
                                autoFocus
                            />
                            <div className="flex justify-between items-center">
                                <div className="flex gap-2">
                                    <input
                                        type="file"
                                        id="file-upload"
                                        className="hidden"
                                        onChange={handleFileChange}
                                    />
                                    <label
                                        htmlFor="file-upload"
                                        className="p-2 rounded-lg bg-dark-800 text-dark-400 hover:text-primary-400 hover:bg-dark-700 transition-all cursor-pointer flex items-center gap-2 text-sm"
                                        title="Attach a file"
                                    >
                                        📎 {file ? file.name : 'Attach File'}
                                    </label>
                                    {file && (
                                        <button
                                            type="button"
                                            onClick={() => setFile(null)}
                                            className="text-accent-400 hover:text-accent-300 text-lg"
                                            title="Remove attachment"
                                        >
                                            &times;
                                        </button>
                                    )}
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => { setIsExpanded(false); setFile(null); }}
                                        className="btn-secondary text-sm"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn-primary text-sm flex items-center gap-2"
                                        disabled={isUploading}
                                    >
                                        {isUploading ? (
                                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                        ) : null}
                                        Post
                                    </button>
                                </div>
                            </div>
                        </form>
                    )}
                </div>
            )}

            {/* Posts feed */}
            {posts.map((post) => (
                <div key={post.id} className="glass-card animate-slide-up">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-sm font-bold">
                            {post.authorName?.charAt(0) || 'T'}
                        </div>
                        <div>
                            <p className="font-semibold">{post.authorName || 'Teacher'}</p>
                            <p className="text-dark-400 text-xs">
                                {new Date(post.createdAt).toLocaleDateString('en-US', {
                                    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                                })}
                            </p>
                        </div>
                    </div>
                    <p className="text-dark-200 leading-relaxed">{post.content}</p>
                    {post.attachments && (
                        <div className="mt-3 flex flex-wrap gap-2">
                            {(Array.isArray(post.attachments) ? post.attachments : []).map((att, i) => (
                                <a
                                    key={i}
                                    href={att.url}
                                    className="badge bg-dark-700 text-dark-300 hover:bg-dark-600"
                                    target="_blank"
                                    rel="noopener"
                                >
                                    📎 {att.name || 'Attachment'}
                                </a>
                            ))}
                        </div>
                    )}
                </div>
            ))}

            {posts.length === 0 && (
                <div className="glass-card text-center py-12">
                    <p className="text-dark-400 text-lg">No posts yet</p>
                    <p className="text-dark-500 text-sm mt-1">Start a conversation with your class</p>
                </div>
            )}
        </div>
    );
}

export function JoinClassroomForm({ onJoin }) {
    const [code, setCode] = useState('');

    return (
        <form
            onSubmit={(e) => { e.preventDefault(); onJoin?.(code); setCode(''); }}
            className="flex gap-2"
        >
            <input
                id="classroom-code"
                type="text"
                placeholder="Enter classroom code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="input-field flex-1 font-mono tracking-wider text-center uppercase"
                maxLength={6}
            />
            <button id="join-classroom-btn" type="submit" className="btn-primary">Join</button>
        </form>
    );
}
