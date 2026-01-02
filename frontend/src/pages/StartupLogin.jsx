import React from "react";
import { useNavigate } from "react-router-dom";
const StartupLogin = () => {
const navigate = useNavigate();

  const submitForm = (e) => {
    e.preventDefault(); // stop page reload
    navigate('/startupdashboard');
  };

  return (
    <div className="h-full flex items-center justify-center pt-50">
      <form
      onSubmit={submitForm}
       className="max-w-sm w-full p-5 bg-gray-700 rounded-lg shadow-lg">
        <div className="mb-5">
          <label
            htmlFor="email"
            className="block mb-2.5 text-sm font-medium text-white"
          >
            Your email
          </label>
          <input
            type="email"
            id="email"
            className="bg-gray-600 border border-gray-500 text-white text-sm rounded-md focus:ring-brand focus:border-brand block w-full px-3 py-2.5"
            placeholder="name@flowbite.com"
            required
          />
        </div>

        <div className="mb-5">
          <label
            htmlFor="password"
            className="block mb-2.5 text-sm font-medium text-white"
          >
            Your password
          </label>
          <input
            type="password"
            id="password"
            className="bg-gray-600 border border-gray-500 text-white text-sm rounded-md focus:ring-brand focus:border-brand block w-full px-3 py-2.5"
            placeholder="••••••••"
            required
          />
        </div>

        <label htmlFor="remember" className="flex items-center mb-5">
          <input
            id="remember"
            type="checkbox"
            className="w-4 h-4 border border-gray-500 rounded bg-gray-600 focus:ring-2 focus:ring-brand-soft"
            required
          />
          <p className="ms-2 text-sm font-medium text-white select-none">
            I agree with the{" "}
            <a href="#" className="text-blue-400 hover:underline">
              terms and conditions
            </a>
            .
          </p>
        </label>

        <button
          type="submit"
          className="w-full text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 font-medium rounded-md text-sm px-4 py-2.5"
          
        >
          Submit
        </button>
      </form>
    </div>
  );
};

export default StartupLogin;
