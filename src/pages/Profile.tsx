import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAppKitAccount } from '@reown/appkit/react';
import { supabase } from "@/integrations/supabase/client";
import Dashboard from "@/components/Dashboard";

const Profile = () => {
  const navigate = useNavigate();
  const { isConnected } = useAppKitAccount();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      // Redirect to home if not connected
      if (!isConnected && !session) {
        navigate('/');
      }
    };

    checkAuth();
  }, [isConnected, navigate]);

  return <Dashboard user={null} onSignOut={() => navigate('/')} />;
};

export default Profile;
