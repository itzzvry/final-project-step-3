import "../styles/Feed.css"
import WriteComment from "./WriteComments";
import {useState} from "react"

function Post({text, postId}){
    const [showCommentForm, setShowCommentForm] = useState(false)
    const [comments, setComments] = useState([])
    const [likes, setLikes] = useState(0)
    const [liked, setLiked] = useState(false)
    const LikePost=()=>{
        if (liked){
            setLikes(likes-1)
            setLiked(false)
        }else{
            setLikes(likes+1)
            setLiked(true)
        }
    }
    
    const addComment = (commentText) =>{
        if (commentText.trim()==="") return
        setComments(
            [...comments,{
                id: Date.now(),
                text: commentText,
            }]
        );
        setShowCommentForm(false);
    }
    const DeleteComment = (commentId) =>{
        const newComments = comments.filter(comment=>comment.id!=commentId)
        setComments(newComments);
    }
    return( <div className="post-card">
            <div className="post-content">
                <p>{text}</p>
            </div>
            <button onClick ={LikePost}>
                ❤️ {likes}
            </button>
            <button 
                className="comment-button"
                onClick={() => setShowCommentForm(!showCommentForm)}
            >
                {showCommentForm ? "Отмена" : " Написать комментарий"}
            </button>
            
            {showCommentForm && (
                <WriteComment 
                    onAddComment={addComment}
                    onCancel={() => setShowCommentForm(false)}
                />
            )}
            
            {comments.length > 0 && (
                <div className="comments-section">
                    
                    {comments.map(comment => (
                        <div key={comment.id} className="comment-item">
                            <div className="comment-text">{comment.text}</div>
                            
                                <button 
                                    className="delete-comment-btn"
                                    onClick={() => DeleteComment(comment.id)}
                                >
                                    Удалить
                                </button>
                            </div>
                        
                    ))}
                </div>
            )}
        </div>
    );
}
export default Post;