/* SettingsView: the theme, the profile, the picture and the password. A guest of the demo has only the theme. */
import { useState } from "react";
import { api, reasonOf } from "../services/api";
import { useUser } from "../contexts/user";
import { useAuth } from "../contexts/auth";
import { useTheme } from "../contexts/theme";
import { useNotification } from "../contexts/notification";
import Icon from "../components/Icon";
import { DEMO } from "../demo";
import { usePage } from "../hooks/usePage";

const SettingsView = () => {
  usePage("Settings");
  const { user, fetchUser, userId, userEmail } = useUser();
  const { login } = useAuth();
  const { themeMode, setTheme } = useTheme();
  const { showNotification } = useNotification();

  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const handleProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put("/users/me", { firstName, lastName, bio });
      fetchUser();
      showNotification("success", "Profile updated!");
    } catch {
      showNotification("error", "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put(`/users/${userId}/password`, { currentPassword, newPassword });
      login({ email: userEmail, token: res.data.token });
      setCurrentPassword("");
      setNewPassword("");
      showNotification("success", "Password changed!");
    } catch (error) {
      showNotification("error", reasonOf(error, "The password was not changed. Try again."));
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("avatar", file);
    try {
      await api.post(`/users/${userId}/avatar`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      fetchUser();
      showNotification("success", "Avatar updated!");
    } catch (error) {
      showNotification("error", reasonOf(error, "The picture was not saved. Try again."));
    }
  };

  return (
    <div className="wrap page">
      <div className="page-head">
        <div>
          <h1>Settings</h1>
          {DEMO && (
            <p className="lead">
              You are a guest, so there is no profile, picture or password to change. The account is
              deleted tonight.
            </p>
          )}
        </div>
      </div>

      <div className="settings">
        <section>
          <h2>Theme</h2>
          <div className="segments" role="group" aria-label="Theme">
            {(["light", "dark", "system"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={themeMode === mode}
                onClick={() => setTheme(mode)}
              >
                <Icon
                  name={mode === "light" ? "sun" : mode === "dark" ? "moon" : "settings"}
                  size={18}
                />
                {mode === "light" ? "Light" : mode === "dark" ? "Dark" : "As the device"}
              </button>
            ))}
          </div>
        </section>

        {!DEMO && (
          <section>
            <h2>Profile</h2>
            <div className="avatar-row">
              <span
                className="avatar"
                style={user?.avatarUrl ? { backgroundImage: `url(${user.avatarUrl})` } : {}}
              >
                {!user?.avatarUrl && (user?.firstName?.[0] || "U")}
              </span>
              <label className="button button-quiet">
                <Icon name="upload" size={18} /> Change the picture
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={handleAvatarUpload}
                />
              </label>
            </div>
            <form onSubmit={handleProfile} className="form">
              <div className="field">
                <label htmlFor="first-name">First name</label>
                <input
                  id="first-name"
                  type="text"
                  autoComplete="given-name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="last-name">Last name</label>
                <input
                  id="last-name"
                  type="text"
                  autoComplete="family-name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="bio">About you</label>
                <textarea
                  id="bio"
                  maxLength={1000}
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
              </div>
              <button type="submit" className="button" disabled={saving}>
                Save the profile
              </button>
            </form>
          </section>
        )}

        {!DEMO && (
          <section>
            <h2>Password</h2>
            <form onSubmit={handlePassword} className="form">
              <div className="field">
                <label htmlFor="current-password">Current password</label>
                <input
                  id="current-password"
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="new-password">New password, at least 8 characters</label>
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={8}
                />
              </div>
              <button type="submit" className="button" disabled={saving}>
                Change the password
              </button>
            </form>
          </section>
        )}
      </div>
    </div>
  );
};

export default SettingsView;
