/* 문의 양식 복사. 메일 프로그램이 없는 PC에서도 양식을 옮겨 쓸 수 있게 한다 */
(function(){
  "use strict";
  var b = document.querySelector('[data-copy]');
  if(!b) return;
  b.addEventListener('click', function(){
    var t = document.getElementById(b.dataset.copy), say = document.getElementById('copied');
    var pick = function(){ getSelection().selectAllChildren(t); say.textContent = '양식을 선택했습니다. Ctrl+C로 복사해 주세요.'; };
    if(!navigator.clipboard) return pick();
    navigator.clipboard.writeText(t.textContent).then(function(){ say.textContent = '양식을 복사했습니다. 메일 본문에 붙여 넣어 주세요.'; }, pick);
  });
})();
