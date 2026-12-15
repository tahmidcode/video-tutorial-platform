import { createContext, useContext, useEffect, useState } from "react";
import { loginUser, registerUser, getMe, toggleSaveVideo } from "../services/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const cachedUser = sessionStorage.getItem("vidlearn_user");
    return cachedUser ? JSON.parse(cachedUser) : null;
  });

  const [token, setToken] = useState(() => {
    return (
      sessionStorage.getItem("userToken") ||
      sessionStorage.getItem("adminToken") ||
      null
    );
  });

  const [loading, setLoading] = useState(true);

  // Sync / verify session on app load
  useEffect(() => {
    async function verifySession() {
      const activeToken =
        sessionStorage.getItem("userToken") ||
        sessionStorage.getItem("adminToken");

      if (activeToken) {
        try {
          const res = await getMe();
          if (res.data?.user) {
            setUser(res.data.user);
            sessionStorage.setItem("vidlearn_user", JSON.stringify(res.data.user));
          }
        } catch (err) {
          console.warn("Session check failed or expired:", err.message);
          // Token is invalid/expired
          sessionStorage.removeItem("userToken");
          sessionStorage.removeItem("adminToken");
          sessionStorage.removeItem("vidlearn_user");
          setUser(null);
          setToken(null);
        }
      }
      setLoading(false);
    }

    verifySession();
  }, []);

  const login = async (credentials) => {
    const res = await loginUser(credentials);
    const { token: receivedToken, user: receivedUser, admin } = res.data;

    const authUser = receivedUser || {
      name: "Administrator",
      email: admin?.email,
      role: "admin",
    };

    setToken(receivedToken);
    setUser(authUser);

    if (authUser.role === "admin") {
      sessionStorage.setItem("adminToken", receivedToken);
    } else {
      sessionStorage.setItem("userToken", receivedToken);
    }

    sessionStorage.setItem("vidlearn_user", JSON.stringify(authUser));
    return authUser;
  };

  const register = async (userData) => {
    const res = await registerUser(userData);
    const { token: receivedToken, user: receivedUser } = res.data;

    setToken(receivedToken);
    setUser(receivedUser);

    sessionStorage.setItem("userToken", receivedToken);
    sessionStorage.setItem("vidlearn_user", JSON.stringify(receivedUser));

    return res.data;
  };

  const logout = () => {
    sessionStorage.removeItem("userToken");
    sessionStorage.removeItem("adminToken");
    sessionStorage.removeItem("vidlearn_user");
    setUser(null);
    setToken(null);
  };

  const updateUser = (updatedUser) => {
    setUser((prev) => {
      const merged = { ...prev, ...updatedUser };
      sessionStorage.setItem("vidlearn_user", JSON.stringify(merged));
      return merged;
    });
  };

  const toggleSave = async (videoId) => {
    if (!user) return false;

    try {
      const res = await toggleSaveVideo(videoId);
      const isSavedNow = res.data.saved;
      const updatedSavedVideos = res.data.savedVideos;

      setUser((prev) => {
        if (!prev) return null;
        const updated = {
          ...prev,
          savedVideos: updatedSavedVideos,
        };
        sessionStorage.setItem("vidlearn_user", JSON.stringify(updated));
        return updated;
      });

      return isSavedNow;
    } catch (err) {
      console.error("Failed to toggle bookmark:", err);
      throw err;
    }
  };

  const isSaved = (videoId) => {
    if (!user || !user.savedVideos) return false;
    return user.savedVideos.includes(videoId);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!user,
        isAdmin: user?.role === "admin",
        login,
        register,
        logout,
        updateUser,
        toggleSave,
        isSaved,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
