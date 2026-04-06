import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Feed.css";
import CreateChannel from "../components/CreateChannel";


const Feed = () => {
    const [posts, setPosts] = useState([]);
    const [channels, setChannels] = useState([]);
    const [user, setUser] = useState(null);
    const [error, setError] = useState("");
    const [showcc, Setshowcc] = useState(false)
    const [showProfile, setShowProfile] = useState(false);
    const [showCreatePost, setShowCreatePost] = useState(false);
    const [selectedPost, setSelectedPost] = useState(null);
    const [newComment, setNewComment] = useState("");
    const [channel, setChannel] = useState({
        name: "",
        description: "",
    });
    const [newPost, setNewPost] = useState({
        channel_id: "",
        content: "",
    });

    const navigate = useNavigate();
    const HandleNews = () => {
        navigate('/News')
    }
    const getToken = () => localStorage.getItem("token");
    
    useEffect(() => {
        const token = getToken();
        if (!token) {

            return;
        }
        fetchUserProfile();
        fetchChannels();
        fetchPosts();
    }, []);

    const fetchUserProfile = async () => {
        try {
            const token = getToken();
            const response = await fetch("http://localhost:3000/me", {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
                const data = await response.json();
                setUser(data);
                localStorage.setItem("user", JSON.stringify(data));
            }
        } catch (error) {
            console.error("Error fetching user:", error);
        }
    };
    const fetchChannels = async () => {
        try {
            const token = getToken();
            const response = await fetch("http://localhost:3000/allchannels", {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
                const data = await response.json();
                console.log(data);
                setChannels(data);

                if (data.length > 0) {
                    setNewPost((prev) => ({ ...prev, channel_id: data[0].id }));
                }
            }
        } catch (error) {
            console.error("Error fetching channels:", error);
        }
    };
    const fetchPosts = async () => {
        try {
            const token = getToken();
            const response = await fetch("http://localhost:3000/posts", {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (response.status === 401) {
                localStorage.removeItem("token");
                navigate("/login");
                return;
            }

            if (response.ok) {
                const data = await response.json();
                setPosts(data);
            } else {
                setError("Ошибка загрузки постов");
            }
        } catch (error) {
            console.error("Error fetching posts:", error);
            setError("Ошибка соединения с сервером");
        }
    };
    const handleCreateChannel = async () => {
        if (!channel.name || !channel.description) {
            setError("Заполните все поля");
            return;
        }
        try {
            const token = getToken();
            const responce = await fetch("http://localhost:3000/channel", {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(channel),
            });
            if (responce.ok) {
                setChannels(...channels, responce);
                setError("");
                alert("created succesfully");
            } else {
                const data = await responce.json();
                alert(data.error);
            }
        } catch (err) {
            console.error("Error creating post:", error);
            setError("Ошибка создания канала");
        }
    };
    const handleCreatePost = async () => {
        if (!newPost.channel_id || !newPost.content) {
            setError("Заполните все поля");
            return;
        }

        try {
            const token = getToken();
            const response = await fetch("http://localhost:3000/posts", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(newPost),
            });

            if (response.ok) {
                setShowCreatePost(false);
                setNewPost({ channel_id: channels[0]?.id || "", content: "" });
                fetchPosts();
                setError("");
            } else {
                const data = await response.json();
                setError(data.error || "Ошибка создания поста");
            }
        } catch (error) {
            console.error("Error creating post:", error);
            setError("Ошибка создания поста");
        }
    };

    const handleAddComment = async (postId) => {
        if (!newComment.trim()) return;

        try {
            const token = getToken();
            const response = await fetch(
                `http://localhost:3000/posts/${postId}/comments`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ content: newComment }),
                },
            );

            if (response.ok) {
                setNewComment("");

                if (selectedPost && selectedPost.id === postId) {
                    fetchPostDetails(postId);
                }
                fetchPosts();
            } else {
                const data = await response.json();
                setError(data.error || "Ошибка добавления комментария");
            }
        } catch (error) {
            console.error("Error adding comment:", error);
            setError("Ошибка добавления комментария");
        }
    };

    const fetchPostDetails = async (postId) => {
        try {
            const token = getToken();
            const response = await fetch(`http://localhost:3000/posts/${postId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (response.ok) {
                const data = await response.json();
                setSelectedPost(data);
            }
        } catch (error) {
            console.error("Error fetching post details:", error);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString() + " " + date.toLocaleTimeString();
    };

    return (
        <div className="feed-container">
            <header className="header">
                <div className="header-right">
                    <div className="user-info" onClick={() => setShowProfile(true)}>
                        <div className="user-avatar">
                            {user?.login?.[0]?.toUpperCase() || "?"}
                        </div>
                        <span className="user-name">{user?.login}</span>
                    </div>
                    <button onClick={handleLogout} className="logout-btn">
                        Выйти
                    </button>
                    <button onClick={HandleNews}>💬Новости</button>
                </div>
            </header>

            <div className="main-content">

                <div className="feed-content">
                    <div className="createsmth">
                        <div className="create-post-card">
                            <div
                                className="create-post-trigger"
                                onClick={() => setShowCreatePost(true)}
                            >
                                <span>Написать пост...</span>
                            </div>
                            <div>
                            <CreateChannel showcc = {showcc} Setshowcc = {Setshowcc} onChannelCreated = {fetchChannels}/></div>
                            </div>
                    </div>
                    {error && <div className="error-message">{error}</div>}

                    <div className="posts-list">
                        {posts.length === 0 ? (
                            <div className="empty-state">
                                <p>Пока нет постов</p>
                                <p>Будьте первым, кто создаст пост!</p>
                            </div>
                        ) : (
                            posts.map((post) => (
                                <div key={post.id} className="post-card">
                                    <div className="post-header">
                                        <div className="post-author">
                                            <div className="author-avatar">
                                                {post.author_name?.[0]?.toUpperCase() || "?"}
                                            </div>
                                            <div>
                                                <div className="author-name">{post.author_name}</div>
                                                <div className="post-channel">
                                                    📺 {post.channel_name}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="post-date">
                                            {formatDate(post.created_at)}
                                        </div>
                                    </div>

                                    <div
                                        className="post-body"
                                        onClick={() => fetchPostDetails(post.id)}
                                    >
                                        <h3 className="post-title">{post.title}</h3>
                                        <p className="post-content">{post.content}</p>
                                    </div>

                                    <div className="post-footer">
                                        <div className="post-stats">
                                            <span>💬 {post.comments_count || 0} комментариев</span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {showProfile && user && (
                <div className="modal-overlay" onClick={() => setShowProfile(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Профиль</h2>
                            <button
                                className="close-btn"
                                onClick={() => setShowProfile(false)}
                            >
                                ×
                            </button>
                        </div>
                        <div className="profile-modal-info">
                            <div className="profile-avatar-large">
                                {user.login?.[0]?.toUpperCase()}
                            </div>
                            <div className="profile-details">
                                <div className="detail-row">
                                    <strong>Логин:</strong> {user.login}
                                </div>
                                <div className="detail-row">
                                    <strong>Роль:</strong>{" "}
                                    {user.role === "teacher" ? "Учитель" : "Ученик"}
                                </div>
                                <div className="detail-row">
                                    <strong>Фамилия</strong> {user.surname}
                                </div>
                                <div className="detail-row">
                                    <strong>Дата регистрации:</strong>{" "}
                                    {new Date(user.created_at).toLocaleDateString()}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showCreatePost && (
                <div className="modal-overlay" onClick={() => setShowCreatePost(false)}>
                    <div
                        className="modal-content create-post-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <h2>Создать пост</h2>
                            <button
                                className="close-btn"
                                onClick={() => setShowCreatePost(false)}
                            >
                                ×
                            </button>
                        </div>
                        <div className="create-post-form">
                            <select
                                value={newPost.channel_id}
                                onChange={(e) =>
                                    setNewPost({
                                        ...newPost,
                                        channel_id: parseInt(e.target.value),
                                    })
                                }
                                className="post-input"
                            >
                                {channels.map((channel) => (
                                    <option key={channel.id} value={channel.id}>
                                        #{channel.name}{" "}
                                        {channel.owner_id === user?.id ? "(мой канал)" : ""}
                                    </option>
                                ))}
                            </select>

                            <textarea
                                placeholder="Содержание поста..."
                                value={newPost.content}
                                onChange={(e) =>
                                    setNewPost({ ...newPost, content: e.target.value })
                                }
                                className="post-textarea"
                                rows="5"
                            />
                            <div className="modal-buttons">
                                <button
                                    className="cancel-btn"
                                    onClick={() => setShowCreatePost(false)}
                                >
                                    Отмена
                                </button>
                                <button className="submit-btn" onClick={handleCreatePost}>
                                    Опубликовать
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {selectedPost && (
                <div className="modal-overlay" onClick={() => setSelectedPost(null)}>
                    <div
                        className="modal-content post-detail-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <h2>📄 {selectedPost.title}</h2>
                            <button
                                className="close-btn"
                                onClick={() => setSelectedPost(null)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="post-detail-info">
                            <div className="post-meta">
                                <span>📺 {selectedPost.channel_name}</span>
                                <span>✍️ {selectedPost.author_name}</span>
                                <span>🕐 {formatDate(selectedPost.created_at)}</span>
                            </div>
                            <div className="post-detail-content">{selectedPost.content}</div>
                        </div>

                        <div className="comments-section">
                            <h3>💬 Комментарии ({selectedPost.comments?.length || 0})</h3>

                            <div className="comments-list">
                                {selectedPost.comments?.length === 0 ? (
                                    <p className="no-comments">
                                        Нет комментариев. Будьте первым!
                                    </p>
                                ) : (
                                    selectedPost.comments?.map((comment) => (
                                        <div key={comment.id} className="comment-item">
                                            <div className="comment-header">
                                                <span className="comment-author">
                                                    👤 {comment.author_name}
                                                </span>
                                                <span className="comment-date">
                                                    {formatDate(comment.created_at)}
                                                </span>
                                            </div>
                                            <div className="comment-content">{comment.content}</div>
                                        </div>
                                    ))
                                )}
                            </div>

                            <div className="add-comment">
                                <textarea
                                    placeholder="Написать комментарий..."
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    className="comment-input"
                                    rows="3"
                                />
                                <button
                                    className="submit-comment-btn"
                                    onClick={() => handleAddComment(selectedPost.id)}
                                >
                                    Отправить
                                </button>
                            </div>
                        </div>

                        {(user?.id === selectedPost.author_id ||
                            user?.role === "teacher") && (
                                <div className="post-detail-footer"></div>
                            )}
                    </div>
                </div>
            )}
        </div>
    );
};
export default Feed;
