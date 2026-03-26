// index.js
require('dotenv').config(); // .env 파일의 변수를 불러옵니다.
const { Client, GatewayIntentBits, Events } = require('discord.js');
const axios = require('axios');    // HTTP 요청용
const cheerio = require('cheerio'); // HTML 파싱용

// 1. 클라이언트 인스턴스 생성 및 권한(Intents) 설정
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,           // 서버 기본 정보 접근 권한
    GatewayIntentBits.GuildMessages,    // 서버 내 메시지 접근 권한
    GatewayIntentBits.MessageContent,   // 사용자가 입력한 메시지의 '내용'을 읽을 권한 (중요!)
  ],
});

async function fetchQuotes() {
  try {
    // 1. axios로 웹페이지 HTML 긁어오기
    const response = await axios.get('https://quotes.toscrape.com/');
    const html = response.data;

    // 2. cheerio로 HTML 로드하기 (이제 jQuery처럼 DOM을 탐색할 수 있습니다)
    const $ = cheerio.load(html);

    console.log($.html());

    // 3. 원하는 데이터 추출하기 (클래스명이 'quote'인 박스를 찾아서 3개만 자름)
    let resultText = '🌟 **오늘의 크롤링 명언 Top 3** 🌟\n\n';
    
    $('.quote').slice(0, 3).each((index, element) => {
      // .text 클래스를 가진 명언 내용 추출
      const text = $(element).find('.text').text(); 
      // .author 클래스를 가진 작가 이름 추출
      const author = $(element).find('.author').text(); 
      
      resultText += `${index + 1}. ${text}\n- **${author}**\n\n`;
    });

    return resultText;
  } catch (error) {
    // 💡 현업 팁: 외부 사이트 접속은 언제든 실패할 수 있으므로 반드시 try-catch를 씁니다.
    console.error('크롤링 중 에러 발생:', error.message);
    return '현재 사이트에서 데이터를 불러올 수 없습니다. 🥲';
  }
}

// 2. 봇이 성공적으로 디스코드에 연결되었을 때 실행 (단 1번만 실행됨)
client.once(Events.ClientReady, (readyClient) => {
  console.log(`✅ 준비 완료! 로그인된 봇: ${readyClient.user.tag}`);
});

// 3. 누군가 메시지를 보냈을 때 실행 (크롤링 전 기초 테스트용)
client.on(Events.MessageCreate, async (message) => {
  // 봇 자신이 보낸 메시지에는 반응하지 않도록 예외 처리 (무한 루프 방지)
  if (message.author.bot) return;

  const m = message.content.split(" ");
  if (message.content === '!명언') {
    // 💡 현업 팁 2: 크롤링은 1~2초 정도 걸릴 수 있습니다. 
    // 봇이 디스코드에서 "타이핑 중..." 상태를 띄우게 해서 사용자가 답답해하지 않게 합니다.
    await message.channel.sendTyping();
    
    // 크롤링 함수 호출 (완료될 때까지 await로 기다림)
    const quotesData = await fetchQuotes(); 
    
    // 결과 전송
    message.reply(quotesData);
  }

  // 사용자가 '!테스트' 라고 입력했을 때의 동작
  else if (m[0] === '!테스트') {
    message.reply(m[0] + "\n");
    message.reply('봇이 정상적으로 작동 중입니다! 🚀');
  }

  else if(m[0] === "!계산") {
    if(m.length != 4) {
        message.reply('잘못 입력 하셨습니다!');
    } else {
        message.reply('답은 ' + eval(m[1]+m[2]+m[3]) + '입니다!');
    }
  }
});

// 4. 발급받은 토큰으로 봇 로그인
client.login(process.env.DISCORD_TOKEN);