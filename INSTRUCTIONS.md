This is a social media app

The UI needs to be similar to linkedin, similar not exact copy
Focus more on the mobile version design

Use Shadcn component to build the ui

Remember the above instruction for rest of the project

Tasks:
1. Create a login/register page
    - Inputs for login - email or username , password - on submit send to /register
    - Inputs for register - email, username, password, TOS checkbox /login - redirect to /feed after login create a feed page

The backend is hosted at http://localhost:5500/api/v1 this will be added to the env, so use thhis base url, all request will go to this base endpoint only

all apis that will return data will have a data paramery in them 
eg res.status(201).json({
            status: 'success',
            message: 'User registered successfully',
            data: {
                user: {
                    id: newUser.id,
                    username: newUser.username,
                    email: newUser.email,
                },
                accessToken,
                refreshToken: encryptedRefreshToken,
            },
        });

create a middleware that send the accesstoken and refresh token with every request

create a auth context that store the user basic info when logged in wrap everything in auth context