import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Createchannel.css"


export default function CreateChannel({ showcc, Setshowcc, onChannelCreated }) {
    const [channel, setChannel] = useState({
        name: "",
        description: ""
    });
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleCancel = () => {
        Setshowcc(false); 
    };
    
    const getToken = () => {
        return localStorage.getItem("token");
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setChannel({
            ...channel,
            [name]: value
        });
        if (error) setError("");
        if (success) setSuccess("");
    };

    const handleCreateChannel = async () => {
        if (!channel.name.trim()) {
            setError("Введите название канала");
            return;
        }
        
        if (!channel.description.trim()) {
            setError("Введите описание канала");
            return;
        }

        if (channel.name.length < 3) {
            setError("Название канала должно содержать минимум 3 символа");
            return;
        }

        if (channel.name.length > 50) {
            setError("Название канала не должно превышать 50 символов");
            return;
        }

        setLoading(true);
        setError("");
        setSuccess("");

        try {
            const token = getToken();
            
            if (!token) {
                setError("Вы не авторизованы. Пожалуйста, войдите снова.");
                setTimeout(() => {
                    navigate("/login");
                }, 2000);
                return;
            }

            const response = await fetch("http://localhost:3000/channels", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    name: channel.name.trim(),
                    description: channel.description.trim()
                })
            });

            if (response.status === 401) {
                setError("Сессия истекла. Пожалуйста, войдите снова.");
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                setTimeout(() => {
                    navigate("/login");
                }, 2000);
                return;
            }

            if (response.ok) {
                const data = await response.json();
                console.log("Channel created:", data);
                
                setSuccess(`Канал "${channel.name}" успешно создан!`);
                
                setChannel({
                    name: "",
                    description: ""
                });
                
    
                if (onChannelCreated) {
                    onChannelCreated();
                }
                
            
                setTimeout(() => {
                    Setshowcc(false);
                }, 2000);
            } else {
                const errorText = await response.text();
                console.error("Server response:", errorText);
                setError("Неизвестная ошибка при создании канала");
            }
        } catch (err) {
            console.error("Network error:", err);
            setError("Ошибка соединения с сервером. Проверьте, запущен ли сервер.");
        } finally {
            setLoading(false);
        }
    };


    if (!showcc) {
        return (
            <button className="floating-create-btn" onClick={() => Setshowcc(true)}>
                <span>+</span> Создать канал
            </button>
        );
    }

    
    return (
        <div className="create-channel-container">
            <div className="create-channel-card">
                <div className="card-header">
                    <h2>Создать новый канал</h2>
                </div>

                <div className="card-body">
                    {error && (
                        <div className="error-message">
                            ⚠️ {error}
                        </div>
                    )}
                    
                    {success && (
                        <div className="success-message">
                            ✅ {success}
                        </div>
                    )}

                    <div className="form-group">
                        <label htmlFor="name">Название канала *</label>
                        <input
                            id="name"
                            name="name"
                            type="text"
                            value={channel.name}
                            onChange={handleChange}
                            disabled={loading}
                            maxLength={50}
                            autoFocus
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="description">Описание канала *</label>
                        <textarea
                            id="description"
                            name="description"
                            value={channel.description}
                            onChange={handleChange}
                            disabled={loading}
                            rows="5"
                            maxLength={500}
                        />
                    </div>

                    <div className="form-actions">
                        <button 
                            onClick={handleCancel}
                            className="cancel-btn"
                            disabled={loading}
                        >
                            Отмена
                        </button>
                        <button 
                            className="submit-btn"
                            onClick={handleCreateChannel}
                            disabled={loading}
                        >
                            {loading ? "Создание..." : "Создать канал"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}