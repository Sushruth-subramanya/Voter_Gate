import React from "react";
import "../styles/mainpage.css";
import Navbar from "../components/navbar";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Landing = () => {
  const { isLoggedIn, user } = useAuth();

  return (
    <div className="bg-gray-900 min-h-screen relative isolate">
      <Navbar />

      <div className="mx-auto max-w-2xl py-32 sm:py-48 lg:py-56 px-6">
        <div className="hidden sm:mb-8 sm:flex sm:justify-center">
          <div className="relative rounded-full px-3 py-1 text-sm/6 text-gray-400 ring-1 ring-white/10 hover:ring-white/20">
            Click here to get more updates on Elections.{" "}
            <Link to="/candidates" className="font-semibold text-indigo-400">
              <span aria-hidden="true" className="absolute inset-0" />
              View Candidates <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>

        <div className="text-center">
          <h1 className="text-5xl font-semibold tracking-tight text-balance text-white sm:text-7xl">
            Online Voting Portal
          </h1>
          <p className="mt-8 text-lg font-medium text-pretty text-gray-400 sm:text-xl/8">
            The facility to vote from anywhere in the world! Cast your vote for
            your favourite candidates, and protect democracy!
          </p>

          {isLoggedIn ? (
            <div className="mt-10 flex flex-col items-center gap-4">
              <p className="text-sm text-gray-400">
                Welcome back,{" "}
                <span className="font-semibold text-indigo-300">{user?.name}</span>
                {" "}
                <span className="text-xs text-gray-500">({user?.voterId})</span>
              </p>
              <Link
                to="/vote"
                className="rounded-md bg-indigo-500 px-6 py-3 text-base font-bold text-white shadow-lg hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 transition-all animate-pulse"
              >
                🗳 VOTE NOW!
              </Link>
            </div>
          ) : (
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link
                to="/login"
                className="rounded-md bg-indigo-500 px-6 py-3 text-base font-bold text-white shadow-lg hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 transition-all"
              >
                🗳 VOTE NOW!
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Bottom gradient blob */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]"
      >
        <div
          style={{
            clipPath:
              "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
          }}
          className="relative left-[calc(50%+3rem)] aspect-1155/678 w-144.5 -translate-x-1/2 bg-linear-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%+36rem)] sm:w-288.75"
        />
      </div>
    </div>
  );
};

export default Landing;
