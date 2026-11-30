import { defineConfig } from "vitest/config";

// GitHub Pages 주소가 https://lazyduck1225.github.io/PhysicsTheoryWebsite/ 라서 base가 필요하다.
// 나중에 개인 도메인을 붙이면 base를 "/"로 바꾼다.
export default defineConfig({
  base: "/PhysicsTheoryWebsite/",
  test: {
    include: ["tests/**/*.test.ts"],
  },
});
