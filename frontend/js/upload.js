const form = document.getElementById('upload-form');
const message = document.getElementById('upload-message');

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const formData = new FormData(form);

    try {
        const response = await fetch('http://localhost:3000/upload', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();

        if (response.ok) {
            message.textContent = result.message || 'Upload successful!';
            message.style.color = 'green';

            form.reset();
        } else {
            message.textContent = result.message || 'Upload failed!';
            message.style.color = 'red';
        }

    } catch (error) {
        message.textContent = 'Something went wrong while uploading.';
        message.style.color = 'red';

        console.error(error);
    }
});