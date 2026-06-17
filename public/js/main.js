

// ================= REGISTER =================
function register() {
    fetch("/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            username: document.getElementById("username").value,
            email: document.getElementById("email").value,
            password: document.getElementById("password").value
        })
    })
    .then(res => res.text())
    .then(data => {
        document.getElementById("msg").innerText = data;
    });
}


// ================= LOGIN =================
function login() {
    fetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            email: document.getElementById("email").value,
            password: document.getElementById("password").value
        })
    })
    .then(res => res.json())
    .then(data => {

        if(data.status === "success"){

            localStorage.setItem("email", data.email);
            localStorage.setItem("username", data.username);

            window.location.href = "/home";

        } else {
            document.getElementById("msg").innerText = "Invalid login";
        }

    });
}


// ================= CREATE POST =================
function createPost() {

    fetch("/create-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            username: localStorage.getItem("username"),
            content: document.getElementById("postContent").value
        })
    })
    .then(res => res.text())
    .then(() => loadPosts());

}


// ================= LOAD POSTS =================
function loadPosts() {

    fetch("/posts")
    .then(res => res.json())
    .then(posts => {

        let feed = document.getElementById("feed");
        feed.innerHTML = "";

        posts.forEach(post => {

            feed.innerHTML += `
                <div class="post">
                    <h4>${post.username}</h4>
                    <p>${post.content}</p>

                    <button onclick="likePost(${post.id})">❤️ Like</button>

                    <div id="comments-${post.id}"></div>

                    <input id="c-${post.id}" placeholder="Add comment">
                    <button onclick="addComment(${post.id})">Send</button>
                    <button onclick="loadComments(${post.id})">View Comments</button>
                </div>
            `;

        });

    });

}


// ================= LIKE POST =================
function likePost(id) {

    fetch("/like/" + id, {
        method: "POST"
    })
    .then(() => alert("Liked!"));

}


// ================= ADD COMMENT =================
function addComment(postId) {

    fetch("/comment/" + postId, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            username: localStorage.getItem("username"),
            comment: document.getElementById("c-" + postId).value
        })
    })
    .then(() => loadComments(postId));

}


// ================= LOAD COMMENTS =================
function loadComments(postId) {

    fetch("/comments/" + postId)
    .then(res => res.json())
    .then(data => {

        let div = document.getElementById("comments-" + postId);
        div.innerHTML = "";

        data.forEach(c => {
            div.innerHTML += `<p><b>${c.username}:</b> ${c.comment}</p>`;
        });

    });

}


// ================= PROFILE PAGE =================
function loadProfile() {

    let email = localStorage.getItem("email");
    let username = localStorage.getItem("username");

    fetch("/user/" + email)
    .then(res => res.json())
    .then(user => {
        document.getElementById("username").innerText = user.username;
        document.getElementById("email").innerText = user.email;
    });

    fetch("/user-posts/" + username)
    .then(res => res.json())
    .then(posts => {

        let div = document.getElementById("myPosts");
        div.innerHTML = "";

        posts.forEach(p => {
            div.innerHTML += `
                <div class="post">
                    <p>${p.content}</p>
                </div>
            `;
        });

    });

}


// ================= AUTO LOAD =================
if(window.location.pathname === "/home"){
    loadPosts();
}

if(window.location.pathname === "/profile"){
    loadProfile();
}
function logout(){
    localStorage.clear();
    window.location.href = "/login";
}