import React from "react";


/* PNG icons from your folder */
import galleryIcon from "./images/gallery.png";
import filmIcon from "./images/film.png";
import userImage from "../../../AdminPannel/images/image 6.png";
import profileLockImage from "../../../AdminPannel/images/Profile Lock 4.png";

const Composer = () => (
    <div className="card composer v2">
        <div className="composer-row">
            <img
                src={userImage}
                alt="user"
                className="composer-avt"
            />
            <div className="composer-pill">
                <input type="text" placeholder="Write a post" />
            </div>
        </div>

        <div className="composer-actions">
            <button type="button" className="composer-ic">
                <img src={galleryIcon} alt="image" />
            </button>
            <button type="button" className="composer-ic">
                <img src={filmIcon} alt="video" />
            </button>
        </div>
    </div>
);

const LockedPanel = () => (
    <div className="card locked-panel">
        <img
            className="lock-img xl"
            src={profileLockImage}
            alt="locked"
        />
    </div>
);

const RailCard = ({ title, children }) => (
    <div className="card rail">
        <div className="rail-title">{title}</div>
        {children}
    </div>
);

export default function LockedFeed() {
    return (
        <main className="feed-wrap">
            <section className="feed-left">
                <Composer />
                <LockedPanel />
            </section>


            <aside className="feed-rail">
                <RailCard title="Notifications">
                    <img
                        className="lock-img sm"
                        src={profileLockImage}
                        alt="locked"
                    />
                </RailCard>

                <RailCard title="People you may know">
                    <img
                        className="lock-img sm"
                        src={profileLockImage}
                        alt="locked"
                    />
                </RailCard>

                <RailCard title="Following">
                    <img
                        className="lock-img sm"
                        src={profileLockImage}
                        alt="locked"
                    />
                </RailCard>
            </aside>
        </main>
    );
}
