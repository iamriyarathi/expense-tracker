import React, { useEffect, useState } from "react";
import useAuth from "../hooks/useAuth";
import { getUserProfile, saveUserProfile } from "../firebase/userProfileService";

function Profile() {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [avatar, setAvatar] = useState("");

  // Load profile
  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const loadProfile = async () => {
      try {
        const data = await getUserProfile(user.uid);
        if (data) {
          setName(data.name || "");
          setPhone(data.phone || "");
          setAvatar(data.avatar || "");
        }
      } catch (err) {
        console.error("Failed to load profile", err);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [user]);

  const handleSave = async () => {
    try {
      await saveUserProfile(user.uid, {
        name,
        phone,
        avatar,
        email: user.email,
      });
      alert("Profile updated successfully!");
    } catch (err) {
  console.error("Failed to save profile:", err);
  alert("Failed to save profile");
}

  };

  if (loading) return <div className="p-6">Loading profile...</div>;

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h1 className="text-3xl font-bold mb-4">My Profile</h1>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow space-y-4">
        {/* Avatar */}
        <div className="text-center">
          {avatar ? (
            <img
              src={avatar}
              alt="Avatar"
              className="w-24 h-24 rounded-full mx-auto mb-2 object-cover"
            />
          ) : (
            <div className="w-24 h-24 rounded-full mx-auto mb-2 bg-gray-300 dark:bg-gray-600 flex items-center justify-center text-xl">
              👤
            </div>
          )}
        </div>

        {/* Name */}
        <input
          type="text"
          placeholder="Full Name"
          className="w-full p-2 border rounded dark:bg-gray-700"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        {/* Phone */}
        <input
          type="text"
          placeholder="Phone Number"
          className="w-full p-2 border rounded dark:bg-gray-700"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        {/* Avatar URL */}
        <input
          type="text"
          placeholder="Avatar Image URL"
          className="w-full p-2 border rounded dark:bg-gray-700"
          value={avatar}
          onChange={(e) => setAvatar(e.target.value)}
        />

        {/* Email (readonly) */}
        <input
          type="email"
          className="w-full p-2 border rounded bg-gray-100 dark:bg-gray-600"
          value={user.email}
          disabled
        />

        <button
          onClick={handleSave}
          className="w-full bg-blue-600 text-white py-2 rounded"
        >
          Save Profile
        </button>
      </div>
    </div>
  );
}

export default Profile;
