# Imagine

Imagine, a project i made in the course [TDDD27 Advanced Web Programming course](https://studieinfo.liu.se/en/kurs/TDDD27) at Linköpings University. 

This project aims att creating a photo album web application. It is inspired by existing application like Google Photos. The basic concept is that users can login and upload/manage their photos in different albums. These albums can be shared with other people where these people can have different permissions for the albums. Albums and photos can also have different visibility depending on the users preference.

## Deliverables

Youtube link to individual oral code screen-cast: https://youtu.be/hatbdpdYQhg

Youtube link to project screencast: https://youtu.be/bzEO3xOSBVE

## Development

The project is run and developed using docker with docker-compose. A requirement is running a linux based OS which supports shell/bash scripts.

To setup the development environment, a few more requirements need to be met.
Python, pip, venv and node are required to perform setup. Run `source dev_setup.sh` to set up the environment.

After this setup you can run the project from the root:

```bash
docker compose up
```

The code will be hot reloaded when edited. When performing database changes, a restart is required:

To rebuild the project:

```bash
docker compose up --build
```

To stop the project (flag is optional):

```bash
docker compose down --remove-orphans
```

Fresh restart of project (deletes database and other media):

```bash
docker compose down --volume --remove-orphans && \
docker network prune -f && \
docker compose up --build
```

It is recommended to install pre-commit which runs checks, linting, formatting and other fixes. For linting and formatting python, ruff is used which in turn is used by pre-commit. This is done by the setup script as stated previously. You can run it manually using `pre-commit run --from-ref origin/HEAD --to-ref HEAD --color always` which only runs on the staged files. Use `pre-commit run --all --color always` to run on everything.

## Specification

The project specification is divided into 5 core areas. These are each described below, what technology they use and how they integrate with the rest of the system.

To integrate and develop the application, docker and docker-compose will be used. This greatly eases setting up and starting the project for development and production. Just running docker compose will setup the neccessary frontend, api, database, webserver etc.

### Frontend

The frontend is where the users interacts with the application.
Technologies that will be used are [React](https://react.dev/) with plain JavaScript for the reactivity and popularity. Planned is also to used [Astro framework](https://astro.build/) for the frontend which integrates well with React. Although first the framework will be evaluated to determine its usefulness.

To perform styling [Tailwind CSS](https://tailwindcss.com/) is used in combination with a UI component library called [daisyUI](https://daisyui.com/) to simplify the styling process instead of timeconsuming raw CSS.

[Axios](https://axios-http.com/) will be used for creating requests to the backend. The reason is primarily for its interceptor feature allowing easy integration with Access/Refresh token authentication.

### API

The API will be created using [Django REST framework](https://www.django-rest-framework.org/) in combination with PostgreSQL as the database. To serve images, objects in the database will store relative paths to images which will then be served using a webserver like nginx. For development djangos builtin static file serving will suffice.

Using the built in [SimpleJWT](https://django-rest-framework-simplejwt.readthedocs.io/en/latest/), auth0 authentication can be integrated in the API verify tokens that are sent from the frontend.

### Authentication

For authentication, [auth0](https://auth0.com/) will be used. This is to separate the authentication flow from the application stack and to not reinvent the wheel when it comes to something as important as auth. The frontend will request auth tokens from the auth0 app and the API described below will validate the tokens against the auth0 app to perform authentication.
