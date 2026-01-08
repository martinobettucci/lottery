import React from "react";

const MadeWithLove = () => {
    return (
        <div
            style={{
                bottom: "1rem",
                right: "1rem",
                zIndex: 9999,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
            }}
        >
      <span
          style={{
              marginTop: "0.5rem",
              color: "#d0d0d0",
              fontWeight: "bold",
          }}
      >
        Made with ❤️ by
        <img
            src="/p2enjoy.svg"
            alt="p2enjoy"
            style={{width: "128px", height: "auto", marginLeft: "0.5rem"}}
        />
      </span>
        </div>
    );
};

export default MadeWithLove;
