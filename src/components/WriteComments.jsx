import React, { useState } from "react";

function WriteComment({ onAddComment, onCancel }) {
    const [commentText, setCommentText] = useState("");

    const handleSubmit = () => {
        if (commentText.trim() === "") {
            alert("Введите текст комментария");
            return;
        }
        onAddComment(commentText);
        setCommentText("");
    };

  

    return (
        <div className="comment-form-container">
            <div className="comment-form">
                <textarea
                    placeholder="Введите ваш комментарий..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    
                   
                />
                <div className="comment-form-buttons">
                    <button 
                        className="cancel-btn"
                        onClick={onCancel}
                    >
                        Отмена
                    </button>
                    <button 
                        className="submit-btn"
                        onClick={handleSubmit}
                    >
                        Отправить комментарий
                    </button>
                </div>
            </div>
        </div>
    );
}

export default WriteComment;