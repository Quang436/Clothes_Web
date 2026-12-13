import { useContext } from "react";
import { MyContext } from "../../context/MyContext";

export const useAuth = () => {
  return useContext(MyContext);
};

export default useAuth;

