        async function loadVideos() {
            const grid = document.getElementById("video-grid");

            try {
                const response = await fetch("http://localhost:3000/videos");
                const result = await response.json();

                if (result.status !== "success") {
                    throw new Error("Failed to load videos");
                }

                result.data.forEach(video => {
                    const link = document.createElement("a");
                    link.href = `/video.html?v=${video.id}`

                    const card = document.createElement("div");
                    card.className = "video-card";

                    const thumbnail = document.createElement("img");
                    thumbnail.className = "video-thumbnail";
                    thumbnail.src = `http://localhost:3000/thumbnail/${video.id}`;
                    thumbnail.alt = video.title;

                    const info = document.createElement("div");
                    info.className = "video-info";

                    const title = document.createElement("h3");
                    title.textContent = video.title;

                    const date = document.createElement("p");
                    date.textContent = new Date(
                        video.uploaded_at
                    ).toLocaleDateString();

                    info.appendChild(title);
                    info.appendChild(date);

                    card.appendChild(thumbnail);
                    card.appendChild(info);

                    link.appendChild(card);

                    grid.appendChild(link);

                });

            } catch (error) {
                console.error(error);
                grid.textContent = "Unable to load videos.";
            }
        }

        loadVideos();