CREATE TABLE users (
    id UUID PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    avatar TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE posts (
    id UUID PRIMARY KEY,
    type VARCHAR(10) NOT NULL,
    description TEXT NOT NULL,
    author_id UUID NOT NULL,
    posted_datetime TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    likes INTEGER DEFAULT 0,
    shares INTEGER DEFAULT 0,
    FOREIGN KEY (author_id) REFERENCES users(id)
);

CREATE TABLE events (
    post_id UUID PRIMARY KEY,
    photo_uploaded TEXT,
    location TEXT,
    FOREIGN KEY (post_id) REFERENCES posts(id)
);

create table event_contributors (
    event_id UUID NOT NULL,
    user_id UUID NOT NULL,
    FOREIGN KEY (event_id) REFERENCES events(post_id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE news (
    post_id UUID PRIMARY KEY,
    photo_uploaded TEXT,
    video_uploaded TEXT,
    FOREIGN KEY (post_id) REFERENCES posts(id)
);

CREATE TABLE polls (
    post_id UUID PRIMARY KEY,
    "type" varchar(10),
    FOREIGN KEY (post_id) REFERENCES posts(id)
);

create table poll_options (
    id UUID PRIMARY KEY,
    poll_id UUID NOT NULL,
    option_text TEXT NOT NULL,
    FOREIGN KEY (poll_id) REFERENCES polls(post_id)
);

create table friends (
    user_id UUID NOT NULL,
    friend_id UUID NOT NULL,
    PRIMARY KEY (user_id, friend_id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (friend_id) REFERENCES users(id)
);

CREATE TABLE comments (
    id UUID PRIMARY KEY,
    post_id UUID NOT NULL,
    author_id UUID NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
    FOREIGN KEY (author_id) REFERENCES users(id)
);

create table likes (
    post_id UUID NOT NULL,
    user_id UUID NOT NULL,
    primary key (post_id, user_id),
    FOREIGN KEY (post_id) REFERENCES posts(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

create table poll_option_votes (
    option_id UUID NOT NULL,
    user_id UUID NOT NULL,
    primary key (option_id, user_id),
    FOREIGN KEY (option_id) REFERENCES poll_options(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

create table friend_request (
    id UUID PRIMARY KEY,
    from_user_id UUID NOT NULL,
    to_user_id UUID NOT NULL,
    FOREIGN KEY (from_user_id) REFERENCES users(id),
    FOREIGN KEY (to_user_id) REFERENCES users(id)
);