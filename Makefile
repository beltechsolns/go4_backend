.PHONY: help install dev start seed clean

help:
	@echo "Go4 Backend - Available Commands"
	@echo "================================="
	@echo "make install     - Install dependencies"
	@echo "make dev         - Start development server (with auto-reload)"
	@echo "make start       - Start production server"
	@echo "make seed        - Seed database with sample data"
	@echo "make clean       - Reinstall node_modules"
	@echo "make test api    - Run API tests"

install:
	npm install

dev:
	npm run dev

start:
	npm start

seed:
	npm run seed

clean:
	rm -rf node_modules package-lock.json
	npm install
test api:
	npm run test:api

.DEFAULT_GOAL := help
