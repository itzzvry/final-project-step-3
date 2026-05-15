import React from "react";
import "../styles/ViewProfile.css";

export default function ViewProfile({ user, onClose }) {
    if (!user) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-window" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose}>×</button>

                <h2>{user.name} {user.surname}</h2>

                <div className="modal-section">
                    <p><strong>Логин:</strong> {user.login}</p>
                    <p><strong>Группа:</strong> {user.group_name}</p>
                    <p><strong>Роль:</strong> {user.role}</p>
                </div>

                <div className="modal-section">
                    <h3>Каналы, где он админ:</h3>
                    {user.channels_admin.length === 0 ? (
                        <p>Нет каналов</p>
                    ) : (
                        <ul>
                            {user.channels_admin.map(ch => (
                                <li key={ch.id}>{ch.name}</li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
}
