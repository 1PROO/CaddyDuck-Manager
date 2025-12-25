import React, { useEffect, useRef } from 'react';

const LogConsole = ({ logs }) => {
    // logs is an array of strings
    // We display them in reverse order (newest top if using flex-col-reverse) 
    // or just map them. My CSS uses flex-direction: column-reverse so logs[0] is at bottom.
    // Wait, flex-direction: column-reverse puts the FIRST element at the BOTTOM.
    // Use standard column and map logs.

    return (
        <div className="card" style={{ marginTop: 'auto' }}>
            <h3 style={{ marginTop: 0 }}>System Logs</h3>
            <div className="log_console">
                {logs.map((log, index) => (
                    <div key={index} className="log_entry">
                        {log}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default LogConsole;
