        async function searchVideos() {
            const params = new URLSearchParams(window.location.search);
            const query = params.get("q") || "";

            const input = document.querySelector(".search-container form input");
            const heading = document.getElementById("search-heading");
            const results = document.getElementById("search-results");

            input.value = query;
            heading.textContent = `Search results for "${query}"`;

            if (!query.trim()) {
                results.textContent = "Enter a search term to find videos.";
                return;
            }

            try {
                const response = await fetch(
                    `http://localhost:3000/videos/search?q=${encodeURIComponent(query)}`
                );

                const result = await response.json();

                if (result.status !== "success") {
                    throw new Error("Failed to search videos");
                }

                results.innerHTML = "";

                console.log(result)

                if (result.data.length === 0) {
                    results.textContent = "No videos found.";
                    return;
                }

                result.data.forEach(video => {
                    const link = document.createElement("a");
                    link.href = `/video.html?v=${video.id}`

                    const card = document.createElement("div");
                    card.className = "search-video-card";

                    const thumbnail = document.createElement("img");
                    thumbnail.className = "search-thumbnail";
                    thumbnail.src = `http://localhost:3000/thumbnail/${video.id}`;
                    thumbnail.alt = video.title;

                    const info = document.createElement("div");
                    info.className = "search-video-info";

                    const title = document.createElement("h2");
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

                    results.appendChild(link);
                });

            } catch (error) {
                console.error(error);
                results.textContent = "Unable to search videos.";
            }
        }

        searchVideos();