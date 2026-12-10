import axios from "axios";
import { useState, useEffect } from "react";

const Testing = () => {
  const [ques, setQues] = useState([]);
  useEffect(() => {
    const fetchData =()=>{
    axios.get(`${(import.meta.env.VITE_BACKEND_URL || "http://localhost:3000").replace(/\/$/, "")}/inter/getques`).then((res) => {
      setQues(res.data.question);
      console.log(res);
    })}
    fetchData()
  }, []);
  return (
  <div>
    {ques.length> 0 ? <h2>{ques[1]}</h2> : Loading}
  </div>
  )
};

export default Testing;
