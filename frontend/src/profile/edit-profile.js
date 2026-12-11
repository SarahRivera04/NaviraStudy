let selectedBanner = null;
let selectedProfilePictureFile = null;
let currentPicture = null;

document.addEventListener("DOMContentLoaded", () => {
    loadProfile();
    document.getElementById("togglePassBtn").addEventListener("click", () => {
        const box = document.getElementById("passwordFields");
        box.hidden = !box.hidden;
        if (box.hidden) ["currPass","newPass","confPass"].forEach(id => document.getElementById(id).value = "");
    });

    document
        .getElementById("saveBtn")
        .addEventListener("click", saveProfile);

    document
        .getElementById("discardBtn")
        .addEventListener("click", () => {

            window.location.href =
                "../profile/profile.html";
        });

    document
        .querySelector(".change-photo-btn")
        .addEventListener("click", () => {

            document
                .getElementById(
                    "profilePictureInput"
                )
                .click();

        });

    document
        .getElementById(
            "profilePictureInput"
        )
        .addEventListener(
            "change",
            handleProfilePictureChange
        );   

    document
        .querySelectorAll(".banner-option")
        .forEach(option => {

            option.addEventListener(
                "click",
                () => {

                    document
                        .querySelectorAll(
                            ".banner-option"
                        )
                        .forEach(item =>
                            item.classList.remove(
                                "selected"
                            )
                        );

                    option.classList.add(
                        "selected"
                    );

                    selectedBanner =
                        option.dataset.banner;

                }
            );

        });

        

});

async function loadProfile() {

    try {

        const token =
            localStorage.getItem(
                "token"
            );

        const response =
            await fetch(
                "http://localhost:3000/api/profile",
                {
                    headers: {
                        Authorization:
                            `Bearer ${token}`
                    }
                }
            );

        if (!response.ok) {

            throw new Error(
                "Failed to load profile"
            );

        }

        const data =
            await response.json();

        populateForm(data);

    } catch (error) {

        console.error(
            "Failed loading profile:",
            error
        );

    }

}

function populateForm(data) {

    document.getElementById(
        "firstName"
    ).value =
        data.user.first_name || "";

    document.getElementById(
        "lastName"
    ).value =
        data.user.last_name || "";

    document.getElementById(
        "username"
    ).value =
        data.user.username || "";

    document.getElementById("emailDisplay").textContent = data.user.email || "";

    document.getElementById(
        "school"
    ).value =
        data.user.school_name || "";

    document.getElementById(
        "classification"
    ).value =
        data.user.classification || "";

    document.getElementById(
        "bio"
    ).value =
        data.user.bio || "";

    document.getElementById("previewPicture").src =
    resolveImage(data.user.profile_picture, "/frontend/images/default-pfp.png");
    currentPicture = data.user.profile_picture;
    selectedBanner =
        data.user.profile_banner;

    document
        .querySelectorAll(".banner-option")
        .forEach(option => {

            if (
                option.dataset.banner === selectedBanner
            ) {

                option.classList.add("selected");

            }

        });

}

function handleProfilePictureChange(event) {

    const file =
        event.target.files[0];

    if (!file) return;

    selectedProfilePictureFile =
        file;

    const reader =
        new FileReader();

    reader.onload = (e) => {

        document.getElementById(
            "previewPicture"
        ).src =
            e.target.result;

    };

    reader.readAsDataURL(file);

}

async function saveProfile() {
    try {
        const token = localStorage.getItem("token");
        let profilePicturePath = currentPicture;
        const bannerPath = selectedBanner;

        if (selectedProfilePictureFile) {
            const formData = new FormData();
            formData.append("picture", selectedProfilePictureFile);

            const uploadResponse = await fetch(
                "http://localhost:3000/api/profile/upload-profile-picture",
                {
                    method: "POST",
                    headers: { Authorization: `Bearer ${token}` },
                    body: formData
                }
            );

            if (!uploadResponse.ok) throw new Error("Profile picture upload failed");

            const uploadData = await uploadResponse.json();
            profilePicturePath = uploadData.imagePath;
        }

        const curr = document.getElementById("currPass").value;
        const next = document.getElementById("newPass").value;
        const conf = document.getElementById("confPass").value;

        const passwordOpen = !document.getElementById("passwordFields").hidden;
        if (passwordOpen && (next || conf || curr)) {
            if (!curr || !next) throw new Error("Fill in current and new password.");
            if (next !== conf) throw new Error("New passwords don't match.");
            if (next.length < 8) throw new Error("Password must be at least 8 characters.");

            const r = await fetch("http://localhost:3000/api/profile/password", {
                method: "PUT",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({ currentPassword: curr, newPassword: next })
            });
            if (!r.ok) throw new Error((await r.json()).error || "Password update failed.");
        }

        const response =
            await fetch(
                "http://localhost:3000/api/profile",
                {
                    method: "PUT",

                    headers: {
                        "Content-Type":
                            "application/json",

                        Authorization:
                            `Bearer ${token}`
                    },

                    body: JSON.stringify({

                        first_name:
                            document.getElementById(
                                "firstName"
                            ).value,

                        last_name:
                            document.getElementById(
                                "lastName"
                            ).value,

                        username:
                            document.getElementById(
                                "username"
                            ).value,

                        school_name:
                            document.getElementById(
                                "school"
                            ).value,

                        classification:
                            document.getElementById(
                                "classification"
                            ).value,

                        bio:
                            document.getElementById(
                                "bio"
                            ).value,

                        profile_picture:
                            profilePicturePath,

                        profile_banner:
                            bannerPath
                    })
                }
            );

        if (!response.ok) {

            throw new Error(
                "Failed to update profile"
            );

        }

        window.location.href =
            "../profile/profile.html";

    } catch (error) {

        console.error(error);

        alert(error.message || "Failed to save profile.");

    }

}
