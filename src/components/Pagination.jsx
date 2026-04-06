import "../styles/Feed.css"
function Pagination ({page, setPage}) {
    return(
        <div className="posts-btn">
            <button onClick = {()=> setPage(p=> Math.max(1,p-1))}>Назад </button>
            <span>Страница {page} </span>
            <button onClick = {()=> setPage(p=> p+1)}>Вперед</button>
        </div>
        
    )
}
export default Pagination;