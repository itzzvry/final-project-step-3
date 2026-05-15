import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Feed.css";

import CreateChannel from "../components/CreateChannel";
const api = import.meta.env.VITE_API_URL;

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
    const [showchange, SetShowChange] = useState(false)
    const [selectedChannel, setSelectedChannel] = useState(null)
    const [channelInfo, setChannelInfo] = useState(null);
    const [showChannelModal, setShowChannelModal] = useState(false);
    const [selecteduser, setSelecteduser]=useState(null)
    const [selectedChannelId, setSelectedChannelId] = useState(null)

   const [changed, setChanged] = useState({
    name: user?.name || "",
    surname: user?.surname || "",
    group_name: user?.group_name || ""
    });

    const [channel, setChannel] = useState({
        name: "",
        description: "",
    });
    const [newPost, setNewPost] = useState({
        channel_id: "",
        content: "",
    });
    const [seacrhChannel, setSearchChannel] = useState("")
    const navigate = useNavigate();
    const HandleNews = () => {
        navigate('/News')
    }
    const HandleInbox = () => {
        navigate('/inbox')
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
            const response = await fetch(`${api}/me`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
                const data = await response.json();
                console.log(data)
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
            const response = await fetch(`${api}/me/channels`, {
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
            const response = await fetch(`${api}/posts`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (response.status === 401) {
                localStorage.removeItem("token");
                navigate("/login");
                return;
            }

            if (response.ok) {
                const data = await response.json();
                console.log(data)
                setPosts(data);
            } else {
                setError("Ошибка загрузки постов");
            }
        } catch (error) {
            console.error("Error fetching posts:", error);
            setError("Ошибка соединения с сервером");
        }
    };
   const fetchChannelInfo = async (channelName) => {
    try {
        const token = getToken();
        const response = await fetch(`${api}/channels/${channelName}`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            console.log("Ошибка:", response.status);
            return;
        }

        const data = await response.json();
        console.log(data)
        setChannelInfo(data);
        setShowChannelModal(true);
    } catch (err) {
        console.log(err);
    }
};

    const handleCreateChannel = async () => {
        if (!channel.name || !channel.description) {
            setError("Заполните все поля");
            return;
        }
        try {
            const token = getToken();
            const responce = await fetch(`${api}/channel`, {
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
            const response = await fetch(`${api}/posts`, {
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
                `${api}/posts/${postId}/comments`,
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
    const deleteChannel = async (channelId) => {
        try {
            const token = getToken();
            const response = await fetch(`${api}/channels/${channelId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                console.log(data.message);


                fetchChannels();


                if (selectedChannelId === channelId) {
                    setSelectedChannelId(null);
                }


                alert('Channel deleted successfully');
                return true;
            } else {
                const error = await response.json();
                console.error('Error deleting channel:', error.error);
                alert(error.error || 'Failed to delete channel');
                return false;
            }
        } catch (error) {
            console.error('Network error:', error);
            alert('Network error while deleting channel');
            return false;
        }
    };
    const handleChanges=(e)=>{
        setChanged({...changed, [e.target.name]:e.target.value})
    }
    const deletePost = async (postId) => {
        try {
            const token = localStorage.getItem("token");

            const response = await fetch(`${api}/posts/${postId}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });


            const text = await response.text();
            console.log("SERVER RESPONSE:", text);

            if (response.ok) {
                const data = JSON.parse(text);
                console.log("Deleted:", data);
                fetchPosts();
            } else {
                console.error("Error:", text);
            }

        } catch (error) {
            console.error("Error deleting post:", error);
        }
    };
    const fetchPostDetails = async (postId) => {
        try {
            const token = getToken();
            const response = await fetch(`${api}/posts/${postId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (response.ok) {
                const data = await response.json();
                console.log(data)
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
    const ViewProfile = async (userId) => {
    if (!userId) {
        console.error("❌ ViewProfile called with undefined userId");
        return;
    }

    const token = getToken();
    const response = await fetch(`${api}/users/${userId}`, {
        method:"GET",
        headers: { Authorization: `Bearer ${token}` }
    });

    const data = await response.json();
    setSelecteduser(data);
};

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString() + " " + date.toLocaleTimeString();
    };
    const filteredPosts = posts.filter((post) =>
    post.channel_name
        ?.toLowerCase()
        .includes(seacrhChannel.toLowerCase())
    );
   const SubmitChanges = async () => {
    try {
        const token = getToken();

        const response = await fetch(`${api}/users/${user.id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(changed)
        });

        const data = await response.json();

        if (!response.ok) {
            console.error("Ошибка:", data.error);
            return;
        }

        setUser(data.user);
        SetShowChange(false);

    } catch (err) {
        console.error("Ошибка запроса:", err);
    }
};

    useEffect(() => {
    if (user) {
        setChanged({
            surname: user.surname || "",
            name: user.name || "",
            group_name: user.group_name || ""
        });
    }
}, [user]);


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
                    <button onClick={HandleInbox}>Входящие</button>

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
                            <div className="create-channel-container">
                                <CreateChannel showcc={showcc} Setshowcc={Setshowcc} onChannelCreated={fetchChannels} /></div>
                        </div>
                    </div>
                    {error && <div className="error-message">{error}</div>}
                    <div className="search-container">
                        <input
                            type="text"
                            placeholder="Поиск по каналу..."
                            value={seacrhChannel}
                            onChange={(e) => setSearchChannel(e.target.value)}
                            className="search-input"
                        />
                    </div>
                    <div className="posts-list">
    {filteredPosts.length === 0 ? (
        <div className="empty-state">
            <p>Пока нет постов</p>
            <p>Будьте первым, кто создаст пост!</p>
        </div>
    ) : (
        filteredPosts.map((post) => (
            <div key={post.id} className="post-card">

                <div className="post-header">
                    <div className="post-author">
                        <div className="author-avatar">
                            {post.author_name?.[0]?.toUpperCase() || "?"}
                        </div>

                        <div>
                            <div className="author-name" onClick={()=>ViewProfile(post.author_id)}>{post.author_name}</div>

                            <div
                                className="post-channel"
                                onClick={() => fetchChannelInfo(post.channel_name)}
                            >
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

                {user && post.author_id === user.id && (
                    <button onClick={() => deletePost(post.id)}>Удалить</button>
                )}
            </div>
        ))
    )}
    {selecteduser && (
    <div className="modal-overlay" onClick={() => setSelecteduser(null)}>
        <div className="modal-window" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelecteduser(null)}>×</button>

            <h2>{selecteduser.name} {selecteduser.surname}</h2>

            <div className="modal-section">
                <p><strong>Логин:</strong> {selecteduser.login}</p>
                <p><strong>Группа:</strong> {selecteduser.group_name}</p>
                <p><strong>Роль:</strong> {selecteduser.role}</p>
            </div>

            <div className="modal-section">
                <h3>Каналы, где он админ:</h3>
                {selecteduser.channels_admin?.length === 0 ? (
                    <p>Нет каналов</p>
                ) : (
                    <ul>
                        {selecteduser.channels_admin.map(ch => (
                            <li key={ch.id}>{ch.name}</li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    </div>
)}


    {showChannelModal && channelInfo && (
        <div className="modal-overlay" onClick={() => setShowChannelModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <h2>{channelInfo.name}</h2>

                <p>
                    <strong>Описание:</strong>{" "}
                    {channelInfo.description || "Нет описания"}
                </p>

                <p>
                    <strong>Владелец:</strong> {channelInfo.owner_name}
                </p>

                <p>
                    <strong>Создан:</strong>{" "}
                    {new Date(channelInfo.created_at).toLocaleString()}
                </p>

                <button onClick={() => setShowChannelModal(false)}>
                    Закрыть
                </button>
            </div>
        </div>
    )}
</div>


            </div>

{showProfile && user && (
    <div className="modal-overlay" onClick={() => setShowProfile(false)}>

        {!showchange && (
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <h2>Профиль</h2>

                <div className="profile-details">
                    <div className="detail-row"><strong>Логин:</strong> {user.login}</div>
                    <div className="detail-row"><strong>Роль:</strong> {user.role === "teacher" ? "Учитель" : "Ученик"}</div>
                    <div className="detail-row"><strong>Фамилия:</strong> {user.surname}</div>
                    <div className="detail-row"><strong>Имя:</strong> {user.name}</div>
                    <div className="detail-row"><strong>Группа:</strong> {user.group_name}</div>
                    <div className="detail-row"><strong>Дата регистрации:</strong> {new Date(user.created_at).toLocaleDateString()}</div>
                </div>

                <button onClick={() => SetShowChange(true)}>Изменить</button>
            </div>
        )}

        {showchange && (
            <div 
                className="modal-content"
                onClick={(e) => e.stopPropagation()}
            >
                <h2>Изменить данные</h2>

                <input
                    name="surname"
                    value={changed.surname}
                    onChange={handleChanges}
                    placeholder="Фамилия"
                />

                <input
                    name="name"
                    value={changed.name}
                    onChange={handleChanges}
                    placeholder="Имя"
                />

                <input
                    name="group_name"
                    value={changed.group_name}
                    onChange={handleChanges}
                    placeholder="Группа"
                />

                <button onClick={SubmitChanges}>Сохранить</button>
                <button onClick={() => SetShowChange(false)}>Отмена</button>
            </div>
        )}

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
        </div>
    );
    
};
export default Feed;
