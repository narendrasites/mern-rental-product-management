// src/components/SocialLoginButtons.tsx
export default function SocialLoginButtons() {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  
    return (
      <div className="space-y-2">
        <button onClick={() => window.location.href = `${baseUrl}/auth/google`} className="btn">Login with Google</button>
        <button onClick={() => window.location.href = `${baseUrl}/auth/facebook`} className="btn">Login with Facebook</button>
        <button onClick={() => window.location.href = `${baseUrl}/auth/linkedin`} className="btn">Login with LinkedIn</button>
        <button onClick={() => window.location.href = `${baseUrl}/auth/github`} className="btn">Login with GitHub</button>
        <button onClick={() => window.location.href = `${baseUrl}/auth/twitter`} className="btn">Login with Twitter</button>
      </div>
    );
  }
  