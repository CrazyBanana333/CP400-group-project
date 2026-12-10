console.log(window.location.href)
var url = new URL(window.location.href)
var v = url.searchParams.get("v");
console.log(v);

const video = document.querySelector('video');
video.querySelector('source').src = `http://localhost:3000/videos/${v}/stream`;
video.load();

(async () => {
    const response = await fetch(`http://localhost:3000/videos/${v}`);
    const responseJSON = await response.json();
    const data = responseJSON.data;

    console.log(data)
    
    const title = document.querySelector('.title');
    title.textContent = data.title;

    const dateString = data.uploaded_at;
    const date = new Date(dateString);
    const formatted = new Intl.DateTimeFormat("en-CA", {
        year: "numeric",
        month: "long",
        day: "numeric",
    }).format(date);

    const dateElement = document.querySelector('.date');
    dateElement.textContent = formatted;

    const description = document.querySelector('.description');
    description.textContent = data.description;

})();

